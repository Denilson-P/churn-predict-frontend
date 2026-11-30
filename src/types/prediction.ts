
export type YesNo = "Yes" | "No";

export type InternetDependentService =
  | "Yes"
  | "No"
  | "No internet service";

export type Gender = "Female" | "Male";

export type MultipleLines = YesNo | "No phone service";

export type InternetService = "DSL" | "Fiber optic" | "No";

export type Contract = "Month-to-month" | "One year" | "Two year";

export type PaymentMethod =
  | "Bank transfer (automatic)"
  | "Credit card (automatic)"
  | "Electronic check"
  | "Mailed check";

export interface PredictRequest {
  gender: Gender;
  SeniorCitizen: 0 | 1;
  Partner: YesNo;
  Dependents: YesNo;
  tenure: number;
  PhoneService: YesNo;
  MultipleLines: MultipleLines;
  InternetService: InternetService;
  OnlineSecurity: InternetDependentService;
  OnlineBackup: InternetDependentService;
  DeviceProtection: InternetDependentService;
  TechSupport: InternetDependentService;
  StreamingTV: InternetDependentService;
  StreamingMovies: InternetDependentService;
  Contract: Contract;
  PaperlessBilling: YesNo;
  PaymentMethod: PaymentMethod;
  MonthlyCharges: number;
  TotalCharges: number;
}

export interface PredictResponse {
  churn_probability: number;
  churn_prediction: 0 | 1;
}
