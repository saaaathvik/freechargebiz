export interface UserProfile {
    age: number;
    annual_income: number;
    monthly_savings: number;
    risk_tolerance: string;
    investment_goal: string;
    investment_horizon: number;
    knowledge_level: string;
    financial_concerns: string;
}

export interface Portfolio {
    stocks: number;
    mutual_funds: number;
    fixed_deposits: number;
    cash: number;
    crypto: number;
}

export interface ChatRequest {
    session_id: string;
    // null when the user skipped onboarding
    profile: UserProfile | null;
    portfolio: Portfolio | null;
    message: string;
}
