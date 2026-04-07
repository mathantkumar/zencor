import uvicorn
from typing import TypedDict, Dict, Any, Optional
from fastapi import FastAPI
from pydantic import BaseModel
from langgraph.graph import StateGraph, START, END

# 1. Standard FastAPI app
app = FastAPI(title="Zencor Directive Engine", description="Headless AI Orchestrator for mapping unified payloads to Directives.")

# 2. Pydantic models aligning with Go ZencorEvent format
class EventPayload(BaseModel):
    merchant_id: str
    module: Optional[str] = None
    event_type: str
    payload: Dict[str, Any]
    customer: Optional[Dict[str, Any]] = None
    logistics: Optional[Dict[str, Any]] = None
    items: Optional[list] = None
    metadata: Optional[Dict[str, Any]] = None

# 3. LangGraph workflow (StateGraph)
class AgentState(TypedDict):
    event: Dict[str, Any]      # The full incoming Go payload map
    risk_score: float
    directive: str
    confidence: float
    explanation: str
    recommendation: str

def analyze_event(state: AgentState) -> AgentState:
    payload = state["event"].get("payload", {})
    customer = state["event"].get("customer", {})
    items = state["event"].get("items", [])
    logistics = state["event"].get("logistics", {})
    
    # 1. Vector A (Customer)
    # historical_rto_offenses dynamically mapped in Go payload layer
    past_rtos = payload.get("historical_rto_offenses", 0) 
    total_orders = customer.get("total_orders_count", 0)
    customer_risk = 0.0
    if total_orders > 0:
        customer_risk = min(past_rtos / total_orders, 1.0)
    elif past_rtos > 0:
        customer_risk = 1.0
        
    # 2. Vector B (Geography)
    pincode = logistics.get("pincode", "")
    geo_risk = 0.2 # Base line
    # Simulated mapping: Pincodes starting with 110 (Delhi) or 400 (Mumbai) have dense but varying transit
    if pincode.startswith("7") or pincode.startswith("8"): 
        geo_risk = 0.8
    elif pincode == "":
        geo_risk = 0.5

    # 3. Vector C (Product Risk)
    # Generic mockup: Fragile items or specific categories represent massive risk mathematically
    product_risk = 0.1
    if any(item.get("is_fragile", False) for item in items):
        product_risk = 0.85
    elif sum(item.get("unit_price", 0) for item in items) > 2000:
        product_risk = 0.6
        
    final_propensity = (customer_risk + geo_risk + product_risk) / 3.0
    
    return {**state, "risk_score": final_propensity}

def evaluate_directive(state: AgentState) -> AgentState:
    payload = state["event"].get("payload", {})
    customer = state["event"].get("customer", {})
    items = state["event"].get("items", [])
    logistics = state["event"].get("logistics", {})
    score = state.get("risk_score", 0.0)
    
    # Destructure L3 Context
    amount = payload.get("amount", 0)
    payment_method = payload.get("payment_method", "").upper()
    is_vip = customer.get("is_vip", False)
    total_orders_count = customer.get("total_orders_count", 0)
    carrier_slug = logistics.get("carrier_slug", "").lower()
    is_fragile = any(item.get("is_fragile", False) for item in items)
    
    # Defaults
    directive = "ACCEPT"
    confidence = 0.95
    explanation = "Transaction looks clean. Proceeding with standard routing."
    recommendation = "None"

    # OVERRIDE 1: VIP Loyalty Output (Overrides risk score logic natively)
    if is_vip:
        score = 0.0
        explanation = "Detected VIP Loyalty marker. Risk vectors artificially mitigated."

    # L3 Phase 30: Intelligent Directives Logic
    
    # Engine Rule 1: High Global Propensity Intercept
    if score > 0.7:
        directive = "INTERCEPT_COD"
        confidence = 0.98
        explanation = f"Tri-Vector Propensity Score {score:.2f} violently exceeded threshold (0.70)."
        recommendation = "Offer 5% Prepaid Discount"
        return {**state, "directive": directive, "confidence": confidence, "explanation": explanation, "recommendation": recommendation}
        
    # Engine Rule 2: Geo Courier Downtimes
    # Simulating Uptime < 90% logic (e.g. shiprocket on failing pincodes)
    geo_risk = score # Approximation from previous state
    uptime_mock = 100 - (geo_risk * 100) # Simple inverse proxy for uptime mapping
    if uptime_mock < 90 and carrier_slug == "shiprocket":
        directive = "SWITCH_COURIER"
        confidence = 0.94
        explanation = f"Primary Gateway pipeline displaying packet degradation ({uptime_mock:.1f}% estimated uptime) across requested logic pathways."
        recommendation = "Route via BlueDart for reliability"
        return {**state, "directive": directive, "confidence": confidence, "explanation": explanation, "recommendation": recommendation}

    # L3 RULE A: Value Risk - Reject Zero-History Ghost Orders
    if total_orders_count == 0 and amount > 5000:
        directive = "BLOCK_COD_REQUIRE_PREPAID"
        confidence = 0.99
        explanation = f"Flagged a massive cart value ({amount}) originating from a ghost guest with zero history. Halting COD intent."
        return {**state, "directive": directive, "confidence": confidence, "explanation": explanation, "recommendation": recommendation}

    # L3 RULE B: Logistics Transit Risk - Fragile Goods over Bad Carriers
    high_damage_carriers = ["shiprocket", "delhivery", "fedex_ground"]
    if is_fragile and carrier_slug in high_damage_carriers:
        directive = "UPGRADE_PACKAGING, INSURE_SHIPMENT"
        confidence = 0.97
        explanation = f"High-density fragile items queued over {carrier_slug} (a statistically high-damage transit vector). Upgrading packing requirements."
        return {**state, "directive": directive, "confidence": confidence, "explanation": explanation, "recommendation": recommendation}

    # Standard Rule: High Risk COD fallback
    if score > 0.5 and payment_method == "COD":
        directive = "BLOCK_COD"
        confidence = 0.98
        explanation = f"Detected marginal RTO risk ({score:.2f}) on a Cash-On-Delivery vector."
        
    return {**state, "directive": directive, "confidence": confidence, "explanation": explanation, "recommendation": recommendation}

# Build and compile graph
workflow = StateGraph(AgentState)
workflow.add_node("analyze_event", analyze_event)
workflow.add_node("evaluate_directive", evaluate_directive)

workflow.add_edge(START, "analyze_event")
workflow.add_edge("analyze_event", "evaluate_directive")
workflow.add_edge("evaluate_directive", END)

app_graph = workflow.compile()

# Phase 39: Active Decision Engine (Orchestrator)
class OrchestrationPayload(BaseModel):
    merchant_id: str
    amount: float
    currency: str
    payment_method: str
    card_bin: str
    customer_details: Dict[str, Any]
    pincode: str

class OrchestratorState(TypedDict):
    request: Dict[str, Any]
    risk_score: float
    selected_gateway: str
    risk_action: str
    explanation: str

def prepayment_risk_engine(state: OrchestratorState) -> OrchestratorState:
    req = state["request"]
    amount = req.get("amount", 0.0)
    customer = req.get("customer_details", {})
    pincode = req.get("pincode", "")
    method = req.get("payment_method", "").upper()
    
    # 1. Customer RTO History (Mock Mapping)
    customer_rto_factor = 0.0
    orders = customer.get("total_orders_count", 0)
    if orders == 0:
        customer_rto_factor = 0.9  # Ghost proxy
    elif orders < 3:
        customer_rto_factor = 0.4
    
    # 2. Pincode Risk
    pincode_risk = 0.2
    if pincode.startswith("7") or pincode.startswith("11"):
        pincode_risk = 0.8
        
    # 3. Order Value Risk
    value_risk = min(amount / 5000.0, 1.0)
    
    # Formula: (Customer * 0.4) + (Pincode * 0.3) + (Order Value * 0.3)
    weighted_score = (customer_rto_factor * 0.4) + (pincode_risk * 0.3) + (value_risk * 0.3)
    
    risk_action = "ALLOW"
    explanation = "Risk score is functionally cleared."
    
    if weighted_score > 0.65 and method == "COD":
        risk_action = "BLOCK_COD"
        explanation = f"Tri-Vector weighted risk ({weighted_score:.2f}) breached 65% ceiling. COD natively blocked."
    elif weighted_score > 0.8:
        risk_action = "REQUIRE_OTP"
        explanation = f"Massive fraud vector detected ({weighted_score:.2f}). Demanding exact structural OTP verification."
        
    return {**state, "risk_score": weighted_score, "risk_action": risk_action, "explanation": explanation}

def payment_router(state: OrchestratorState) -> OrchestratorState:
    req = state["request"]
    amount = req.get("amount", 0.0)
    bin_code = req.get("card_bin", "")
    
    # Mocking BIN Success Database
    bin_performance = {
        "411111": {"stripe": 99.1, "razorpay": 82.4}, # Visa Classic
        "555555": {"stripe": 88.0, "razorpay": 98.7}, # Mastercard Premium
    }
    
    selected_gateway = "stripe" # Default
    explanation = state.get("explanation", "")
    
    # 1. Amount Rule Overlay
    if amount > 10000.0:
        selected_gateway = "stripe"
        explanation += " | Forced Stripe due to ultra-high cart value (> $10k bounds)."
    else:
        # 2. BIN Routing Overlay
        if bin_code in bin_performance:
            perf = bin_performance[bin_code]
            if perf["razorpay"] > perf["stripe"]:
                selected_gateway = "razorpay"
                explanation += f" | BIN {bin_code} historically performs better on Razorpay natively."
            else:
                selected_gateway = "stripe"
                explanation += f" | BIN {bin_code} historically mapped to Stripe bounds."
    
    return {**state, "selected_gateway": selected_gateway, "explanation": explanation.strip(" | ")}

# Compile Phase 39 Graph
orch_workflow = StateGraph(OrchestratorState)
orch_workflow.add_node("prepayment_risk_engine", prepayment_risk_engine)
orch_workflow.add_node("payment_router", payment_router)

orch_workflow.add_edge(START, "prepayment_risk_engine")
orch_workflow.add_edge("prepayment_risk_engine", "payment_router")
orch_workflow.add_edge("payment_router", END)

orch_graph = orch_workflow.compile()

# 4. Legacy POST Endpoint
@app.post("/v1/get-directive")
async def get_directive(data: EventPayload):
    initial_state = {
        "event": data.model_dump(),
        "risk_score": 0.0,
        "directive": "",
        "confidence": 0.0,
        "explanation": "",
        "recommendation": ""
    }
    
    result = app_graph.invoke(initial_state)
    
    return {
        "directive": result["directive"],
        "confidence": result["confidence"],
        "explanation": result["explanation"],
        "recommendation": result["recommendation"]
    }

# Phase 39 POST Endpoint
@app.post("/v1/orchestrate")
async def orchestrate_payment(data: OrchestrationPayload):
    initial_state = {
        "request": data.model_dump(),
        "risk_score": 0.0,
        "selected_gateway": "",
        "risk_action": "",
        "explanation": ""
    }
    
    result = orch_graph.invoke(initial_state)
    
    return {
        "selected_gateway": result["selected_gateway"],
        "risk_action": result["risk_action"],
        "explanation": result["explanation"]
    }

# 5. Application entrypoint
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
