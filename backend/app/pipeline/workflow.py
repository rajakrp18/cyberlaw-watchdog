"""
LangGraph workflow for processing newly ingested legal documents using Groq.
"""
from __future__ import annotations

import logging
from typing import Dict, Any

from langchain_core.messages import SystemMessage, HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import END, StateGraph

from app.config import settings
from app.pipeline.state import PipelineState, ClassificationOutput, ImpactNoteOutput
from app.services.gemini_client import get_effective_gemini_key

logger = logging.getLogger(__name__)

# Dynamic LLM helper so runtime key updates and per-request BYOK keys take effect immediately
def get_llm() -> ChatGoogleGenerativeAI:
    return ChatGoogleGenerativeAI(
        model=settings.gemini_model,
        google_api_key=get_effective_gemini_key() or "dummy",
        temperature=0.1,
    )

async def classify_document(state: PipelineState) -> Dict[str, Any]:
    """Node: Classifies the document and assigns relevance score."""
    logger.info(f"Classifying document {state['document_id']}")
    
    system_prompt = """You are an expert Indian Cyber Law attorney.
Your task is to classify incoming legal records and news items for an Indian cyber law firm.
Assign relevant legal tags and a strict priority score (P0 to P3):
- P0 (Critical): ONLY primary binding Supreme Court / High Court writ judgments, interim orders, or mandatory RBI / CERT-In / MHA statutory directives with immediate compliance deadlines.
- P1 (High): Secondary legal news reporting directly on an active High Court / Supreme Court order or regulatory freeze/directive (`LEGAL_NEWS`), or operational regulatory advisories. Never assign P0 to secondary news journalism.
- P2 (Background): Police FIR/raid news, individual scam incident reports, bank fraud news coverage, or enforcement statistics (`NEWS_ARTICLE`).
- P3 (Archive): General awareness explainers, opinion/editorial columns, consumer safety tips, or commentary articles.
Be conservative: never treat a news article or opinion column as a binding P0 court judgment."""

    human_prompt = f"""
Title: {state['title']}
Authority: {state['authority']}
Type: {state['document_type']}

Content (First 4000 chars):
{state['raw_text'][:4000]}
"""
    
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=human_prompt)
    ]
    
    try:
        classifier = get_llm().with_structured_output(ClassificationOutput)
        result: ClassificationOutput = await classifier.ainvoke(messages)
        return {"classification": result}
    except Exception as e:
        logger.error(f"Classification failed: {e}")
        return {"error": str(e)}

async def generate_impact_note(state: PipelineState) -> Dict[str, Any]:
    """Node: Generates the structured impact note if relevance is high enough."""
    if state.get("error"):
        return {}

    classification = state.get("classification")
    
    # If P3 (Archive), we might skip the deep impact note generation to save tokens
    if classification and classification.relevance_score.value == "P3":
        logger.info(f"Skipping impact note for P3 document {state['document_id']}")
        return {
            "impact_note": ImpactNoteOutput(
                what_happened="Archived as low relevance.",
                authority_detail=state['authority'],
                legal_status="N/A",
                what_changed="N/A",
                practical_relevance="None.",
                caution="None.",
                flagged_for_review=False,
                flag_reason=None
            )
        }
        
    logger.info(f"Generating impact note for document {state['document_id']}")
    
    system_prompt = """You are an expert Indian Cyber Law attorney.
Generate a structured legal impact note for the provided document.
Focus strictly on cybercrime: bank account freezes, NCRP complaints, intermediary liability, etc.
Do not hallucinate. If the text is unclear, set flagged_for_review to True."""

    human_prompt = f"""
Title: {state['title']}
Content (First 8000 chars):
{state['raw_text'][:8000]}
"""
    
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=human_prompt)
    ]
    
    try:
        note_generator = get_llm().with_structured_output(ImpactNoteOutput)
        result: ImpactNoteOutput = await note_generator.ainvoke(messages)
        return {"impact_note": result}
    except Exception as e:
        logger.error(f"Impact note generation failed: {e}")
        return {"error": str(e)}

def build_pipeline() -> StateGraph:
    """Builds the LangGraph state machine."""
    workflow = StateGraph(PipelineState)
    
    workflow.add_node("classify", classify_document)
    workflow.add_node("impact_note", generate_impact_note)
    
    workflow.set_entry_point("classify")
    workflow.add_edge("classify", "impact_note")
    workflow.add_edge("impact_note", END)
    
    return workflow.compile()

# Singleton graph instance
agent_pipeline = build_pipeline()
