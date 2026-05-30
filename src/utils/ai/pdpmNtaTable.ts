export const PDPM_NTA_TABLE = `
PDPM NON-THERAPY ANCILLARY (NTA) COMORBIDITY POINT TABLE

Condition / Extensive Service | Source | Points
---------------------------------------------------------------------

HIV/AIDS | SNF Claim | 8

Parenteral IV Feeding: Level High | MDS Item K0510A2, K0710A2 | 7

Special Treatments/Programs: Intravenous Medication Post-admit | MDS Item O0100H2 | 5

Special Treatments/Programs: Ventilator or Respirator Post-admit | MDS Item O0100F2 | 4

Parenteral IV Feeding: Level Low | MDS Item K0510A2, K0710A2, K0710B2 | 3
Lung Transplant Status | MDS Item I8000 | 3

Special Treatments/Programs: Transfusion Post-admit | MDS Item O0100I2 | 2
Major Organ Transplant Status, Except Lung | MDS Item I8000 | 2
Active Diagnoses: Multiple Sclerosis | MDS Item I5200 | 2
Opportunistic Infections | MDS Item I8000 | 2
Active Diagnoses: Asthma COPD Chronic Lung Disease | MDS Item I6200 | 2
Bone/Joint/Muscle Infections/Necrosis (Except Aseptic Necrosis of Bone) | MDS Item I8000 | 2
Chronic Myeloid Leukemia | MDS Item I8000 | 2
Wound Infection | MDS Item I2500 | 2
Active Diagnoses: Diabetes Mellitus | MDS Item I2900 | 2

Endocarditis | MDS Item I8000 | 1
Immune Disorders | MDS Item I8000 | 1
End-Stage Liver Disease | MDS Item I8000 | 1
Other Foot Skin Problems: Diabetic Foot Ulcer | MDS Item M1040B | 1
Narcolepsy and Cataplexy | MDS Item I8000 | 1
Cystic Fibrosis | MDS Item I8000 | 1
Special Treatments/Programs: Tracheostomy Care Post-admit | MDS Item O0100E2 | 1
Active Diagnoses: Multi-Drug Resistant Organism (MDRO) | MDS Item I1700 | 1
Special Treatments/Programs: Isolation Post-admit | MDS Item O0100M2 | 1
Specified Hereditary Metabolic/Immune Disorders | MDS Item I8000 | 1
Morbid Obesity | MDS Item I8000 | 1
Special Treatments/Programs: Radiation Post-admit | MDS Item O0100B2 | 1
Highest Stage of Unhealed Pressure Ulcer – Stage 4 | MDS Item M0300D1 | 1
Psoriatic Arthropathy and Systemic Sclerosis | MDS Item I8000 | 1

Chronic Pancreatitis | MDS Item I8000 | 1
Proliferative Diabetic Retinopathy and Vitreous Hemorrhage | MDS Item I8000 | 1
Other Foot Skin Problems: Foot Infection / Open Lesion on Foot | MDS Item M1040A, M1040B, M1040C | 1
Complications of Specified Implanted Device or Graft | MDS Item I8000 | 1
Bladder and Bowel Appliances: Intermittent Catheterization | MDS Item H0100D | 1
Inflammatory Bowel Disease | MDS Item I1300 | 1
Aseptic Necrosis of Bone | MDS Item I8000 | 1
Special Treatments/Programs: Suctioning Post-admit | MDS Item O0100D2 | 1
Cardio-Respiratory Failure and Shock | MDS Item I8000 | 1
Myelodysplastic Syndromes and Myelofibrosis | MDS Item I8000 | 1
Systemic Lupus Erythematosus / Connective Tissue Disorders / Inflammatory Spondylopathies | MDS Item I8000 | 1
Diabetic Retinopathy (Except Proliferative) | MDS Item I8000 | 1
Nutritional Approaches While a Resident: Feeding Tube | MDS Item K0510B2 | 1
Severe Skin Burn or Condition | MDS Item I8000 | 1
Intractable Epilepsy | MDS Item I8000 | 1
Active Diagnoses: Malnutrition | MDS Item I5600 | 1
Disorders of Immunity (Except RxCC97 Immune Disorders) | MDS Item I8000 | 1
Cirrhosis of Liver | MDS Item I8000 | 1
Bladder and Bowel Appliances: Ostomy | MDS Item H0100C | 1
Respiratory Arrest | MDS Item I8000 | 1
Pulmonary Fibrosis and Other Chronic Lung Disorders | MDS Item I8000 | 1
`;