export type EpcrSection = {
  id: number;
  title: string;
};

export type EpcrAgency = {
  id: string;
  name: string;
  address: string;
  logoUri: string | null;
};

export type EpcrAgencyInitialization = {
  agencies: EpcrAgency[];
  canChooseAgency: boolean;
  selectedAgencyId: string | null;
};

export type PatientInformationDraft = {
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  sex: string;
  primaryPhone: string;
  secondaryPhone: string;
  language: string;
  treatmentDate: string;
  treatmentTime: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  emailAddress: string;
  interpreterNeeded: string;
};

export type PunchTimeMetadata = {
  timeZoneId: string;
  abbreviation: string;
  displayTime: string;
  punchedTime: string;
  capturedAtUtc: string;
};

export type PatientInformationDraftField = keyof PatientInformationDraft;

export type PatientInformationSaveAction = 'save' | 'next';

export type IdInsuranceDocumentKey =
  | 'idFront'
  | 'idBack'
  | 'passport'
  | 'primaryInsuranceFront'
  | 'primaryInsuranceBack'
  | 'secondaryInsuranceFront'
  | 'secondaryInsuranceBack'
  | 'travelInsurance';

export type IdInsuranceImage = {
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize?: number;
  uploadedDocument?: UploadedDocumentReference;
};

export type UploadedDocumentReference = {
  path: string;
  name: string;
  size: string;
};

export type IdInsuranceDraft = {
  documents: Partial<Record<IdInsuranceDocumentKey, IdInsuranceImage>>;
  primarySubscriber: 'Yes' | 'No' | '';
  insuranceNameNoCard: string;
};

export type TransportTimeKey =
  | 'dispatch'
  | 'onScene'
  | 'leavingScene'
  | 'arrivedAtHospital'
  | 'available';

export type TransportDetailsDraft = {
  pickUpAddress: string;
  hospitalDestination: string;
  startingMileage: string;
  endingMileage: string;
  mileageUnit: 'mi' | 'km';
  times: Record<TransportTimeKey, string>;
};

export type ChiefComplaintCategory = 'Injury' | 'Illness';

export type ChiefComplaintDetailsDraft = {
  chiefComplaint: string;
  category: ChiefComplaintCategory;
  dateOfInjury: string;
  timeOfInjury: string;
  placeOfInjury: string;
  injuryTypes: string[];
  injuryCauses: string[];
  injuryNarrative: string;
  dateOfOnset: string;
  timeOfOnset: string;
  primarySymptoms: string;
  illnessTypes: string[];
  illnessNarrative: string;
};

export type MedicationsHistoryDraft = {
  medications: string;
  allergies: string;
  medicalHistory: string;
};

export type VitalsSystemKey =
  | 'headNeck'
  | 'eyesPupils'
  | 'chestLungs'
  | 'extremities'
  | 'neurological';

export type VitalsSystemAssessment = {
  status: 'normal' | 'abnormal' | '';
  finding: string;
};

export type VitalsExaminationEntry = {
  time: string;
  bloodPressure: string;
  pulse: string;
  temperature: string;
  respiration: string;
  height: string;
  weight: string;
  systems: Record<VitalsSystemKey, VitalsSystemAssessment>;
  generalAppearance: string;
  additionalFindings: string;
};

export type VitalsExaminationDraft = {
  observations: [VitalsExaminationEntry, VitalsExaminationEntry];
};

export type BodyMarking = {
  id: string;
  strokeId?: string;
  x: number;
  y: number;
  bodyPart: string;
};

export type BodyAssessmentEntry = {
  primaryBodyPart: string;
  painScale: string;
  notes: string;
};

export type BodyAssessmentDraft = {
  markings: BodyMarking[];
  assessments: BodyAssessmentEntry[];
};

export type TreatmentEquipmentDraft = {
  treatments: string[];
  equipment: string[];
  otherEquipment: string;
};

export type SignaturePoint = { x: number; y: number };
export type SignatureDrawing = SignaturePoint[][];
export type HqPaymentSignature = SignatureDrawing;

export type HqPaymentEntry = {
  id: string;
  paymentDate: string;
  amount: string;
  patientSignature: SignatureDrawing;
  patientSignatureImageData: string;
  patientSignatureName: string;
  patientSignatureAcknowledged: boolean;
  providerSignature: SignatureDrawing;
  providerSignatureImageData: string;
  providerSignatureName: string;
  providerSignatureAcknowledged: boolean;
  creditCardInPatientName: 'Yes' | 'No' | '';
  paymentTakenOn: 'Provider Portal' | 'HQ Portal' | '';
  paymentDocument: IdInsuranceImage | null;
};

export function createEPCRPaymentDraftId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, token => {
    const random = Math.floor(Math.random() * 16);
    return (token === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}

export type HqPartialPaymentDraft = {
  payments: HqPaymentEntry[];
  emailAddress: string;
};

export type DocumentsClaimFormsDraft = {
  temporaryNotes: string;
};

export type PatientSignaturesDraft = {
  typedSignature: string;
  signatureDate: string;
  physicalSignature: SignatureDrawing;
};

export type ProviderSignaturePartyDraft = {
  name: string;
  date: string;
  licenseNumber: string;
  signature: SignatureDrawing;
};

export type ProviderSignaturesDraft = {
  treatingProvider: ProviderSignaturePartyDraft;
  driver: ProviderSignaturePartyDraft;
};

export const EPCR_SECTIONS: EpcrSection[] = [
  { id: 1, title: 'Agency Information' },
  { id: 2, title: 'Patient Information' },
  { id: 3, title: 'ID & Insurance' },
  { id: 4, title: 'Transport Details' },
  { id: 5, title: 'Chief Complaint & Details' },
  { id: 6, title: 'Medications & History' },
  { id: 7, title: 'Vitals & Examination' },
  { id: 8, title: 'Body Assessment' },
  { id: 9, title: 'Treatment & Equipment' },
  { id: 10, title: 'HQ Partial Payment Details' },
  { id: 11, title: 'Documents & Claim Forms' },
  { id: 12, title: 'Patient Signatures' },
  { id: 13, title: 'Provider Signatures' },
  { id: 14, title: 'Submit to Operations' },
];
