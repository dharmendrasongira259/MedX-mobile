import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AgencyInformationCard from '../components/AgencyInformationCard';
import BodyAssessmentForm from '../components/BodyAssessmentForm';
import ChiefComplaintDetailsForm from '../components/ChiefComplaintDetailsForm';
import DocumentsClaimFormsForm from '../components/DocumentsClaimFormsForm';
import EPCRPreviewModal, {
  type EPCRPreviewRow,
} from '../components/EPCRPreviewModal';
import HqPartialPaymentForm from '../components/HqPartialPaymentForm';
import IdInsuranceForm from '../components/IdInsuranceForm';
import MedicationsHistoryForm from '../components/MedicationsHistoryForm';
import PatientSignaturesForm from '../components/PatientSignaturesForm';
import { EpcrStepProgress } from '../components/EpcrWorkflowStep';
import SubmitToOperationsForm, {
  type EPCRLinkedCall,
} from '../components/SubmitToOperationsForm';
import PatientInformationForm from '../components/PatientInformationForm';
import ProviderSignaturesForm from '../components/ProviderSignaturesForm';
import TreatmentEquipmentForm from '../components/TreatmentEquipmentForm';
import TransportDetailsForm from '../components/TransportDetailsForm';
import VitalsExaminationForm from '../components/VitalsExaminationForm';
import useEPCRAgencyInitialization from '../hooks/useEPCRAgencyInitialization';
import usePatientInformationDraft from '../hooks/usePatientInformationDraft';
import { createEPCRPaymentDraftId, EPCR_SECTIONS } from '../types/epcrTypes';
import { ApiError } from '../../../shared/api/apiClient';
import InlineNotice from '../../../shared/components/ui/InlineNotice';
import {
  createEPCRCall,
  getEPCRPossiblePatientMatches,
  saveEPCRBodyAssessment,
  saveEPCRChiefComplaintDetails,
  saveEPCRDocumentsClaimForms,
  saveEPCRHQPartialPayment,
  saveEPCRIdInsurance,
  saveEPCRMedicationsHistory,
  saveEPCRPatientSignatures,
  saveEPCRProviderSignatures,
  saveEPCRTreatmentEquipment,
  saveEPCRTransportDetails,
  saveEPCRVitalsExamination,
  sendEPCRHQPaymentSummaryEmail,
  submitEPCRToOperations,
  validateEPCRBeforeCall,
  type EPCRPatientMatch,
} from '../api/epcrApi';
import type {
  BodyAssessmentDraft,
  ChiefComplaintDetailsDraft,
  DocumentsClaimFormsDraft,
  HqPartialPaymentDraft,
  IdInsuranceDraft,
  MedicationsHistoryDraft,
  PatientSignaturesDraft,
  ProviderSignaturesDraft,
  TransportDetailsDraft,
  TreatmentEquipmentDraft,
  VitalsExaminationDraft,
  VitalsExaminationEntry,
} from '../types/epcrTypes';

const emptyIdInsuranceDraft: IdInsuranceDraft = {
  documents: {},
  primarySubscriber: '',
  insuranceNameNoCard: '',
};

const emptyTransportDetailsDraft: TransportDetailsDraft = {
  pickUpAddress: '',
  hospitalDestination: '',
  startingMileage: '',
  endingMileage: '',
  mileageUnit: 'mi',
  times: {
    dispatch: '',
    onScene: '',
    leavingScene: '',
    arrivedAtHospital: '',
    available: '',
  },
};

const emptyChiefComplaintDetailsDraft: ChiefComplaintDetailsDraft = {
  chiefComplaint: '',
  category: 'Injury',
  dateOfInjury: '',
  timeOfInjury: '',
  placeOfInjury: '',
  injuryTypes: [],
  injuryCauses: [],
  injuryNarrative: '',
  dateOfOnset: '',
  timeOfOnset: '',
  primarySymptoms: '',
  illnessTypes: [],
  illnessNarrative: '',
};

const emptyMedicationsHistoryDraft: MedicationsHistoryDraft = {
  medications: '',
  allergies: '',
  medicalHistory: '',
};

function createEmptyVitalsObservation(): VitalsExaminationEntry {
  return {
    time: '',
    bloodPressure: '',
    pulse: '',
    temperature: '',
    respiration: '',
    height: '',
    weight: '',
    systems: {
      headNeck: { status: '', finding: '' },
      eyesPupils: { status: '', finding: '' },
      chestLungs: { status: '', finding: '' },
      extremities: { status: '', finding: '' },
      neurological: { status: '', finding: '' },
    },
    generalAppearance: '',
    additionalFindings: '',
  };
}

const emptyVitalsExaminationDraft: VitalsExaminationDraft = {
  observations: [
    createEmptyVitalsObservation(),
    createEmptyVitalsObservation(),
  ],
};

const emptyBodyAssessmentDraft: BodyAssessmentDraft = {
  markings: [],
  assessments: [{ primaryBodyPart: '', painScale: '', notes: '' }],
};

const emptyTreatmentEquipmentDraft: TreatmentEquipmentDraft = {
  treatments: [],
  equipment: [],
  otherEquipment: '',
};

function createEmptyHqPartialPaymentDraft(): HqPartialPaymentDraft {
  return {
    payments: [
      {
        id: createEPCRPaymentDraftId(),
        paymentDate: '',
        amount: '',
        patientSignature: [],
        patientSignatureImageData: '',
        patientSignatureName: '',
        patientSignatureAcknowledged: false,
        providerSignature: [],
        providerSignatureImageData: '',
        providerSignatureName: '',
        providerSignatureAcknowledged: false,
        creditCardInPatientName: '',
        paymentTakenOn: '',
        paymentDocument: null,
      },
    ],
    emailAddress: '',
  };
}

const emptyDocumentsClaimFormsDraft: DocumentsClaimFormsDraft = {
  temporaryNotes: '',
};

const emptyPatientSignaturesDraft: PatientSignaturesDraft = {
  typedSignature: '',
  signatureDate: '',
  physicalSignature: [],
};

const emptyProviderSignaturesDraft: ProviderSignaturesDraft = {
  treatingProvider: {
    name: '',
    date: '',
    licenseNumber: '',
    signature: [],
  },
  driver: {
    name: '',
    date: '',
    licenseNumber: '',
    signature: [],
  },
};

type EpcrScreenProps = {
  onBack: () => void;
};

function EpcrScreen({ onBack }: EpcrScreenProps) {
  const [currentSectionId, setCurrentSectionId] = useState(1);
  const [isCreatingNewDraft, setIsCreatingNewDraft] = useState(false);
  const [selectedAgencyId, setSelectedAgencyId] = useState<string | null>(null);
  const [agencyAddressOverride, setAgencyAddressOverride] = useState<{
    agencyId: string;
    value: string;
  } | null>(null);
  const [idInsuranceDraft, setIdInsuranceDraft] = useState(
    emptyIdInsuranceDraft,
  );
  const [idInsuranceSavedMessage, setIdInsuranceSavedMessage] = useState<
    string | null
  >(null);
  const [transportDetailsDraft, setTransportDetailsDraft] = useState(
    emptyTransportDetailsDraft,
  );
  const [transportSavedMessage, setTransportSavedMessage] = useState<
    string | null
  >(null);
  const [chiefComplaintDetailsDraft, setChiefComplaintDetailsDraft] = useState(
    emptyChiefComplaintDetailsDraft,
  );
  const [chiefComplaintSavedMessage, setChiefComplaintSavedMessage] = useState<
    string | null
  >(null);
  const [medicationsHistoryDraft, setMedicationsHistoryDraft] = useState(
    emptyMedicationsHistoryDraft,
  );
  const [medicationsHistorySavedMessage, setMedicationsHistorySavedMessage] =
    useState<string | null>(null);
  const [vitalsExaminationDraft, setVitalsExaminationDraft] = useState(
    emptyVitalsExaminationDraft,
  );
  const [vitalsExaminationSavedMessage, setVitalsExaminationSavedMessage] =
    useState<string | null>(null);
  const [bodyAssessmentDraft, setBodyAssessmentDraft] = useState(
    emptyBodyAssessmentDraft,
  );
  const [bodyAssessmentSavedMessage, setBodyAssessmentSavedMessage] = useState<
    string | null
  >(null);
  const [treatmentEquipmentDraft, setTreatmentEquipmentDraft] = useState(
    emptyTreatmentEquipmentDraft,
  );
  const [treatmentEquipmentSavedMessage, setTreatmentEquipmentSavedMessage] =
    useState<string | null>(null);
  const [hqPartialPaymentDraft, setHqPartialPaymentDraft] = useState(
    createEmptyHqPartialPaymentDraft,
  );
  const [hqPartialPaymentSavedDraft, setHqPartialPaymentSavedDraft] =
    useState<HqPartialPaymentDraft | null>(null);
  const [hqPartialPaymentSavedMessage, setHqPartialPaymentSavedMessage] =
    useState<string | null>(null);
  const [documentsClaimFormsDraft, setDocumentsClaimFormsDraft] = useState(
    emptyDocumentsClaimFormsDraft,
  );
  const [documentsClaimFormsSavedMessage, setDocumentsClaimFormsSavedMessage] =
    useState<string | null>(null);
  const [patientSignaturesDraft, setPatientSignaturesDraft] = useState(
    emptyPatientSignaturesDraft,
  );
  const [patientSignaturesSavedMessage, setPatientSignaturesSavedMessage] =
    useState<string | null>(null);
  const [providerSignaturesDraft, setProviderSignaturesDraft] = useState(
    emptyProviderSignaturesDraft,
  );
  const [providerSignaturesSavedMessage, setProviderSignaturesSavedMessage] =
    useState<string | null>(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [patientSignatureImageData, setPatientSignatureImageData] =
    useState('');
  const [providerSignatureImageData, setProviderSignatureImageData] =
    useState('');
  const [driverSignatureImageData, setDriverSignatureImageData] = useState('');
  const [isSavingSection, setIsSavingSection] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<
    'idle' | 'prepared' | 'submitted'
  >('idle');
  const [isPreparingSubmission, setIsPreparingSubmission] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [patientMatches, setPatientMatches] = useState<EPCRPatientMatch[]>([]);
  const [patientMatchPageStart, setPatientMatchPageStart] = useState(0);
  const [hasMorePatientMatches, setHasMorePatientMatches] = useState(false);
  const [selectedPatientMatchId, setSelectedPatientMatchId] = useState<
    number | null
  >(null);
  const [linkedCall, setLinkedCall] = useState<EPCRLinkedCall | null>(null);
  const [submissionOutcomeUnknown, setSubmissionOutcomeUnknown] =
    useState(false);
  const savingRef = useRef(false);
  const creatingNewDraftRef = useRef(false);
  const preparingSubmissionRef = useRef(false);
  const submittingRef = useRef(false);
  const linkedCallRef = useRef<EPCRLinkedCall | null>(null);
  const pendingPaymentEmailRequestRef = useRef<{
    email: string;
    requestId: string;
  } | null>(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWideLandscape = width >= 768 && width > height;
  const headerHorizontalPadding = isWideLandscape ? 32 : 20;
  const contentHorizontalPadding = isWideLandscape ? 32 : 16;
  const contentMaxWidth = isWideLandscape ? 1180 : 720;
  const agencyInitialization = useEPCRAgencyInitialization();
  const patientDraft = usePatientInformationDraft();
  const agencyData = agencyInitialization.data;

  useEffect(() => {
    if (!agencyData) return;

    setSelectedAgencyId(currentId => {
      if (
        currentId &&
        agencyData.agencies.some(agency => agency.id === currentId)
      ) {
        return currentId;
      }
      return agencyData.selectedAgencyId;
    });
  }, [agencyData]);

  const selectedAgency =
    agencyData?.agencies.find(agency => agency.id === selectedAgencyId) ?? null;
  const agencyAddress =
    selectedAgency && agencyAddressOverride?.agencyId === selectedAgency.id
      ? agencyAddressOverride.value
      : selectedAgency?.address ?? '';
  const agencyForDraft = selectedAgency
    ? { ...selectedAgency, address: agencyAddress }
    : null;

  const previewPatientName = [
    patientDraft.patient.firstName,
    patientDraft.patient.middleName,
    patientDraft.patient.lastName,
  ]
    .map(name => name.trim())
    .filter(Boolean)
    .join(' ');
  const previewIncidentNarrative =
    chiefComplaintDetailsDraft.category === 'Injury'
      ? chiefComplaintDetailsDraft.injuryNarrative
      : chiefComplaintDetailsDraft.illnessNarrative;
  const previewRows: EPCRPreviewRow[] = [
    { label: 'Patient Name', value: previewPatientName },
    { label: 'Date of Birth', value: patientDraft.patient.dateOfBirth },
    {
      label: 'Hospital Destination',
      value: transportDetailsDraft.hospitalDestination,
    },
    {
      label: 'Provider',
      value: providerSignaturesDraft.treatingProvider.name,
    },
    { label: 'Incident Narrative', value: previewIncidentNarrative },
  ];
  const operationsStepUnlocked =
    submissionStatus === 'prepared' ||
    submissionStatus === 'submitted' ||
    submissionOutcomeUnknown;
  const previousSection = EPCR_SECTIONS.find(
    section => section.id === currentSectionId - 1,
  );

  function markSubmissionDirty() {
    setSubmissionError(null);
    if (linkedCallRef.current || submissionOutcomeUnknown) return;
    setSubmissionStatus('idle');
    setPatientMatches([]);
    setPatientMatchPageStart(0);
    setHasMorePatientMatches(false);
    setSelectedPatientMatchId(null);
  }

  function requireEPCRId() {
    if (!patientDraft.epcrId) {
      throw new ApiError(
        'Save Patient Information before saving this section.',
      );
    }
    return patientDraft.epcrId;
  }

  function resetSectionsForNewEPCR() {
    setIdInsuranceDraft({
      documents: {},
      primarySubscriber: '',
      insuranceNameNoCard: '',
    });
    setIdInsuranceSavedMessage(null);
    setTransportDetailsDraft({
      ...emptyTransportDetailsDraft,
      times: { ...emptyTransportDetailsDraft.times },
    });
    setTransportSavedMessage(null);
    setChiefComplaintDetailsDraft({
      ...emptyChiefComplaintDetailsDraft,
      injuryTypes: [],
      injuryCauses: [],
      illnessTypes: [],
    });
    setChiefComplaintSavedMessage(null);
    setMedicationsHistoryDraft({ ...emptyMedicationsHistoryDraft });
    setMedicationsHistorySavedMessage(null);
    setVitalsExaminationDraft({
      observations: [
        createEmptyVitalsObservation(),
        createEmptyVitalsObservation(),
      ],
    });
    setVitalsExaminationSavedMessage(null);
    setBodyAssessmentDraft({
      markings: [],
      assessments: [{ primaryBodyPart: '', painScale: '', notes: '' }],
    });
    setBodyAssessmentSavedMessage(null);
    setTreatmentEquipmentDraft({
      treatments: [],
      equipment: [],
      otherEquipment: '',
    });
    setTreatmentEquipmentSavedMessage(null);
    setHqPartialPaymentDraft(createEmptyHqPartialPaymentDraft());
    setHqPartialPaymentSavedDraft(null);
    setHqPartialPaymentSavedMessage(null);
    setDocumentsClaimFormsDraft({ temporaryNotes: '' });
    setDocumentsClaimFormsSavedMessage(null);
    setPatientSignaturesDraft({
      typedSignature: '',
      signatureDate: '',
      physicalSignature: [],
    });
    setPatientSignaturesSavedMessage(null);
    setProviderSignaturesDraft({
      treatingProvider: {
        name: '',
        date: '',
        licenseNumber: '',
        signature: [],
      },
      driver: { name: '', date: '', licenseNumber: '', signature: [] },
    });
    setProviderSignaturesSavedMessage(null);
    setPatientSignatureImageData('');
    setProviderSignatureImageData('');
    setDriverSignatureImageData('');
    setIsPreviewVisible(false);
    setSubmissionStatus('idle');
    setSubmissionError(null);
    setPatientMatches([]);
    setPatientMatchPageStart(0);
    setHasMorePatientMatches(false);
    setSelectedPatientMatchId(null);
    setLinkedCall(null);
    linkedCallRef.current = null;
    setSubmissionOutcomeUnknown(false);
    pendingPaymentEmailRequestRef.current = null;
  }

  async function startNewEPCR() {
    if (
      creatingNewDraftRef.current ||
      isCreatingNewDraft ||
      patientDraft.isSaving ||
      isSavingSection ||
      isPreparingSubmission ||
      isSubmitting
    ) {
      return;
    }
    if (!selectedAgency) {
      setCurrentSectionId(1);
      return;
    }

    creatingNewDraftRef.current = true;
    setIsCreatingNewDraft(true);
    try {
      const createdEPCRId = await patientDraft.createNewDraft(
        agencyForDraft,
        agencyData?.canChooseAgency ?? false,
      );
      if (!createdEPCRId) return;
      resetSectionsForNewEPCR();
      setCurrentSectionId(2);
    } finally {
      creatingNewDraftRef.current = false;
      setIsCreatingNewDraft(false);
    }
  }

  async function performSectionSave(
    task: (epcrId: number) => Promise<unknown>,
    onSaved: () => void,
    nextSectionId?: number,
  ) {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSavingSection(true);
    try {
      await task(requireEPCRId());
      onSaved();
      markSubmissionDirty();
      if (nextSectionId) setCurrentSectionId(nextSectionId);
    } catch (error) {
      Alert.alert(
        'Could not save section',
        error instanceof Error
          ? error.message
          : 'The section could not be saved. Check your connection and try again.',
      );
    } finally {
      savingRef.current = false;
      setIsSavingSection(false);
    }
  }

  async function savePatientInformationAndContinue() {
    const saved = await patientDraft.savePatientInformation(
      agencyForDraft,
      agencyData?.canChooseAgency ?? false,
      'next',
    );
    if (saved) {
      markSubmissionDirty();
      setCurrentSectionId(3);
    }
  }

  function saveIdInsurance(andContinue: boolean) {
    void performSectionSave(
      async epcrId => {
        const savedDraft = await saveEPCRIdInsurance(epcrId, idInsuranceDraft);
        setIdInsuranceDraft(savedDraft);
      },
      () => setIdInsuranceSavedMessage('ID & Insurance saved.'),
      andContinue ? 4 : undefined,
    );
  }

  function saveTransportDetails(andContinue: boolean) {
    void performSectionSave(
      epcrId => saveEPCRTransportDetails(epcrId, transportDetailsDraft),
      () => setTransportSavedMessage('Transport Details saved.'),
      andContinue ? 5 : undefined,
    );
  }

  function saveChiefComplaintDetails(andContinue: boolean) {
    void performSectionSave(
      epcrId =>
        saveEPCRChiefComplaintDetails(epcrId, chiefComplaintDetailsDraft),
      () => setChiefComplaintSavedMessage('Chief Complaint & Details saved.'),
      andContinue ? 6 : undefined,
    );
  }

  function saveMedicationsHistory(andContinue: boolean) {
    void performSectionSave(
      epcrId => saveEPCRMedicationsHistory(epcrId, medicationsHistoryDraft),
      () => setMedicationsHistorySavedMessage('Medications & History saved.'),
      andContinue ? 7 : undefined,
    );
  }

  function saveVitalsExamination(andContinue: boolean) {
    void performSectionSave(
      epcrId => saveEPCRVitalsExamination(epcrId, vitalsExaminationDraft),
      () => setVitalsExaminationSavedMessage('Vitals & Examination saved.'),
      andContinue ? 8 : undefined,
    );
  }

  function saveBodyAssessment(andContinue: boolean) {
    void performSectionSave(
      epcrId => saveEPCRBodyAssessment(epcrId, bodyAssessmentDraft),
      () => setBodyAssessmentSavedMessage('Body Assessment saved.'),
      andContinue ? 9 : undefined,
    );
  }

  function saveTreatmentEquipment(andContinue: boolean) {
    void performSectionSave(
      epcrId => saveEPCRTreatmentEquipment(epcrId, treatmentEquipmentDraft),
      () => setTreatmentEquipmentSavedMessage('Treatment & Equipment saved.'),
      andContinue ? 10 : undefined,
    );
  }

  function saveHqPartialPayment(andContinue: boolean) {
    void performSectionSave(
      async epcrId => {
        const savedDraft = await saveEPCRHQPartialPayment(
          epcrId,
          hqPartialPaymentDraft,
        );
        setHqPartialPaymentDraft(savedDraft);
        setHqPartialPaymentSavedDraft(savedDraft);
      },
      () =>
        setHqPartialPaymentSavedMessage('HQ Partial Payment Details saved.'),
      andContinue ? 11 : undefined,
    );
  }

  function saveDocumentsClaimForms(andContinue: boolean) {
    void performSectionSave(
      epcrId => saveEPCRDocumentsClaimForms(epcrId, documentsClaimFormsDraft),
      () =>
        setDocumentsClaimFormsSavedMessage('Documents & Claim Forms saved.'),
      andContinue ? 12 : undefined,
    );
  }

  function savePatientSignatures(
    andContinue: boolean,
    physicalSignature = patientSignatureImageData,
  ) {
    void performSectionSave(
      epcrId =>
        saveEPCRPatientSignatures(
          epcrId,
          patientSignaturesDraft,
          physicalSignature,
        ),
      () => setPatientSignaturesSavedMessage('Patient Signatures saved.'),
      andContinue ? 13 : undefined,
    );
  }

  function saveProviderSignatures(
    providerSignature = providerSignatureImageData,
    driverSignature = driverSignatureImageData,
  ) {
    void performSectionSave(
      epcrId =>
        saveEPCRProviderSignatures(
          epcrId,
          providerSignaturesDraft,
          providerSignature,
          driverSignature,
        ),
      () => setProviderSignaturesSavedMessage('Provider Signatures saved.'),
    );
  }

  async function saveAllSectionsForSubmission(signatures?: {
    provider: string;
    driver: string;
  }) {
    const epcrId = await patientDraft.savePatientInformation(
      agencyForDraft,
      agencyData?.canChooseAgency ?? false,
      'save',
    );
    if (!epcrId) {
      throw new ApiError(
        patientDraft.error || 'Patient Information could not be saved.',
      );
    }

    const saves: Array<[string, () => Promise<unknown>]> = [
      [
        'ID & Insurance',
        async () => {
          const savedDraft = await saveEPCRIdInsurance(
            epcrId,
            idInsuranceDraft,
          );
          setIdInsuranceDraft(savedDraft);
        },
      ],
      [
        'Transport Details',
        () => saveEPCRTransportDetails(epcrId, transportDetailsDraft),
      ],
      [
        'Chief Complaint & Details',
        () => saveEPCRChiefComplaintDetails(epcrId, chiefComplaintDetailsDraft),
      ],
      [
        'Medications & History',
        () => saveEPCRMedicationsHistory(epcrId, medicationsHistoryDraft),
      ],
      [
        'Vitals & Examination',
        () => saveEPCRVitalsExamination(epcrId, vitalsExaminationDraft),
      ],
      [
        'Body Assessment',
        () => saveEPCRBodyAssessment(epcrId, bodyAssessmentDraft),
      ],
      [
        'Treatment & Equipment',
        () => saveEPCRTreatmentEquipment(epcrId, treatmentEquipmentDraft),
      ],
      [
        'HQ Partial Payment Details',
        async () => {
          const savedDraft = await saveEPCRHQPartialPayment(
            epcrId,
            hqPartialPaymentDraft,
          );
          setHqPartialPaymentDraft(savedDraft);
          setHqPartialPaymentSavedDraft(savedDraft);
        },
      ],
      [
        'Documents & Claim Forms',
        () => saveEPCRDocumentsClaimForms(epcrId, documentsClaimFormsDraft),
      ],
      [
        'Patient Signatures',
        () =>
          saveEPCRPatientSignatures(
            epcrId,
            patientSignaturesDraft,
            patientSignatureImageData,
          ),
      ],
      [
        'Provider Signatures',
        () =>
          saveEPCRProviderSignatures(
            epcrId,
            providerSignaturesDraft,
            signatures?.provider ?? providerSignatureImageData,
            signatures?.driver ?? driverSignatureImageData,
          ),
      ],
    ];

    for (const [sectionName, save] of saves) {
      try {
        await save();
      } catch (error) {
        throw new ApiError(
          `${sectionName}: ${
            error instanceof Error ? error.message : 'could not be saved.'
          }`,
        );
      }
    }

    return epcrId;
  }

  async function prepareSubmission(options?: {
    signatures?: { provider: string; driver: string };
    navigateToFinalStep?: boolean;
  }) {
    if (preparingSubmissionRef.current || submittingRef.current) return;
    preparingSubmissionRef.current = true;
    setIsPreparingSubmission(true);
    setSubmissionError(null);
    setSubmissionStatus('idle');
    try {
      const epcrId = await saveAllSectionsForSubmission(options?.signatures);
      await validateEPCRBeforeCall(epcrId);
      const result = await getEPCRPossiblePatientMatches(epcrId, 0);
      setPatientMatches(result.matches);
      setPatientMatchPageStart(0);
      setHasMorePatientMatches(result.hasMore);
      setSelectedPatientMatchId(null);
      setSubmissionStatus('prepared');
      if (options?.navigateToFinalStep) setCurrentSectionId(14);
    } catch (error) {
      const invalidSectionId = (
        error as ApiError & { invalidSectionId?: number }
      ).invalidSectionId;
      if (invalidSectionId && invalidSectionId >= 1 && invalidSectionId <= 13) {
        setCurrentSectionId(invalidSectionId);
        Alert.alert(
          `Review ${
            EPCR_SECTIONS[invalidSectionId - 1]?.title ?? 'this section'
          }`,
          error instanceof Error
            ? error.message
            : 'Complete the required fields and prepare the report again.',
        );
      }
      setSubmissionError(
        error instanceof Error
          ? error.message
          : 'The ePCR could not be prepared for submission.',
      );
      if (
        options?.navigateToFinalStep &&
        !(invalidSectionId && invalidSectionId >= 1 && invalidSectionId <= 13)
      ) {
        Alert.alert(
          'Could not prepare ePCR',
          error instanceof Error
            ? error.message
            : 'Review the required report sections and try again.',
        );
      }
    } finally {
      preparingSubmissionRef.current = false;
      setIsPreparingSubmission(false);
    }
  }

  async function loadPatientMatchPage(pageStartRecord: number) {
    const epcrId = patientDraft.epcrId;
    if (!epcrId) return;
    setIsPreparingSubmission(true);
    setSubmissionError(null);
    try {
      const result = await getEPCRPossiblePatientMatches(
        epcrId,
        pageStartRecord,
      );
      setPatientMatches(result.matches);
      setPatientMatchPageStart(pageStartRecord);
      setHasMorePatientMatches(result.hasMore);
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : 'Possible patient matches could not be loaded.',
      );
    } finally {
      setIsPreparingSubmission(false);
    }
  }

  async function submitPreparedReport() {
    if (submittingRef.current || preparingSubmissionRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      const epcrId = await saveAllSectionsForSubmission();
      await validateEPCRBeforeCall(epcrId);

      let existingCall = linkedCallRef.current;
      if (!existingCall) {
        existingCall = await createEPCRCall(
          epcrId,
          selectedPatientMatchId === null ? 'new' : 'existing',
          selectedPatientMatchId ?? 0,
        );
        linkedCallRef.current = existingCall;
        setLinkedCall(existingCall);
      }

      await submitEPCRToOperations(epcrId);
      setSubmissionStatus('submitted');
      setSubmissionError(null);
    } catch (error) {
      const invalidSectionId = (
        error as ApiError & { invalidSectionId?: number }
      ).invalidSectionId;
      if (invalidSectionId && invalidSectionId >= 1 && invalidSectionId <= 13) {
        setCurrentSectionId(invalidSectionId);
        Alert.alert(
          `Review ${
            EPCR_SECTIONS[invalidSectionId - 1]?.title ?? 'this section'
          }`,
          error instanceof Error
            ? error.message
            : 'Complete the required fields before submitting.',
        );
      }
      if ((error as ApiError & { outcomeUnknown?: boolean }).outcomeUnknown) {
        setSubmissionOutcomeUnknown(true);
      }
      setSubmissionError(
        error instanceof Error
          ? error.message
          : 'The ePCR submission could not be confirmed.',
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function sendPaymentSummaryEmail(email: string) {
    const pendingRequest = pendingPaymentEmailRequestRef.current;
    if (pendingRequest && pendingRequest.email !== email) {
      throw new ApiError(
        'A previous email result is unconfirmed. Use the same recipient or contact support before sending to another address.',
      );
    }
    const request = pendingRequest ?? {
      email,
      requestId: createEPCRPaymentDraftId(),
    };
    pendingPaymentEmailRequestRef.current = request;
    const message = await sendEPCRHQPaymentSummaryEmail(
      requireEPCRId(),
      email,
      request.requestId,
    );
    pendingPaymentEmailRequestRef.current = null;
    return message;
  }

  function selectSection(stepId: number) {
    if (stepId === 14 && !operationsStepUnlocked) return;
    if (submissionOutcomeUnknown && stepId !== 14) {
      Alert.alert(
        'Submission status unconfirmed',
        'Reload or reopen this ePCR to check its status before making more changes.',
      );
      return;
    }
    if (submissionStatus === 'submitted' && stepId !== 14) {
      Alert.alert(
        'ePCR submitted',
        'This report has already been submitted to Operations.',
      );
      return;
    }
    setCurrentSectionId(stepId);
  }

  return (
    <View
      className="flex-1 bg-slate-50"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <StatusBar barStyle="dark-content" />
      <View
        className="bg-white py-3"
        style={{
          paddingHorizontal: headerHorizontalPadding,
          borderBottomWidth: 1,
          borderBottomColor: '#e2e8f0',
        }}
      >
        <View
          className="w-full flex-row items-center justify-between"
          style={{
            maxWidth: isWideLandscape ? 1180 : 720,
            alignSelf: isWideLandscape ? 'flex-start' : 'center',
          }}
        >
          <Pressable
            accessibilityLabel="Back to dashboard"
            accessibilityRole="button"
            className="flex-row items-center active:opacity-70"
            onPress={onBack}
            style={{ minHeight: 40, paddingHorizontal: 8, borderRadius: 12 }}
          >
            <Text
              maxFontSizeMultiplier={1.1}
              style={{
                marginRight: 5,
                color: '#073fd6',
                fontSize: 21,
                lineHeight: 24,
                fontWeight: '400',
              }}
            >
              ‹
            </Text>
            <Text
              maxFontSizeMultiplier={1.1}
              style={{
                color: '#073fd6',
                fontSize: 14,
                lineHeight: 18,
                fontWeight: '700',
              }}
            >
              Dashboard
            </Text>
          </Pressable>
          <View className="flex-row items-center" style={{ gap: 8 }}>
            {patientDraft.epcrId ? (
              <View
                accessibilityLabel={
                  submissionStatus === 'submitted'
                    ? 'ePCR status: submitted'
                    : 'ePCR status: draft'
                }
                style={{
                  minHeight: 32,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 11,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: '#f3d08c',
                  backgroundColor: '#fff8e8',
                }}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={{
                    color: '#9a6700',
                    fontSize: 11,
                    lineHeight: 15,
                    fontWeight: '700',
                  }}
                >
                  {submissionStatus === 'submitted' ? 'Submitted' : 'Draft'}
                </Text>
              </View>
            ) : null}
            <Pressable
              accessibilityLabel="Create new ePCR"
              accessibilityRole="button"
              accessibilityState={{
                disabled:
                  !selectedAgency ||
                  agencyInitialization.isLoading ||
                  patientDraft.isSaving ||
                  isCreatingNewDraft ||
                  isSavingSection ||
                  isPreparingSubmission ||
                  isSubmitting,
                busy: isCreatingNewDraft,
              }}
              disabled={
                !selectedAgency ||
                agencyInitialization.isLoading ||
                patientDraft.isSaving ||
                isCreatingNewDraft ||
                isSavingSection ||
                isPreparingSubmission ||
                isSubmitting
              }
              onPress={() => void startNewEPCR()}
              style={{
                minHeight: 32,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 12,
                borderRadius: 999,
                backgroundColor: '#eaf1ff',
                opacity:
                  !selectedAgency ||
                  agencyInitialization.isLoading ||
                  patientDraft.isSaving ||
                  isCreatingNewDraft ||
                  isSavingSection ||
                  isPreparingSubmission ||
                  isSubmitting
                    ? 0.68
                    : 1,
              }}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={{
                  color: '#073fd6',
                  fontSize: 12,
                  lineHeight: 16,
                  fontWeight: '700',
                }}
              >
                {isCreatingNewDraft ? 'Creating…' : 'New ePCR'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            alignItems: 'center',
            flexGrow: 1,
            paddingHorizontal: contentHorizontalPadding,
            paddingTop: 20,
            paddingBottom: 24,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full" style={{ maxWidth: contentMaxWidth }}>
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.15}
              style={{
                marginBottom: 12,
                color: '#0f172a',
                fontSize: 18,
                lineHeight: 24,
                fontWeight: '700',
              }}
            >
              Electronic Patient Care Report
            </Text>

            {patientDraft.error && currentSectionId !== 2 ? (
              <InlineNotice message={patientDraft.error} />
            ) : null}

            <EpcrStepProgress
              currentStep={currentSectionId}
              onBack={
                currentSectionId === 2 && previousSection
                  ? () => setCurrentSectionId(previousSection.id)
                  : undefined
              }
              previousTitle={
                currentSectionId === 2 ? previousSection?.title : undefined
              }
              onSelectStep={selectSection}
              lockedStepIds={operationsStepUnlocked ? [] : [14]}
              sections={EPCR_SECTIONS}
              totalSteps={EPCR_SECTIONS.length}
            />

            {isSavingSection ? (
              <View
                accessibilityRole="progressbar"
                className="mb-3 flex-row items-center justify-center rounded-xl bg-white px-4 py-3"
                style={{ borderWidth: 1, borderColor: '#dbe3ee' }}
              >
                <ActivityIndicator size="small" color="#073fd6" />
                <Text
                  style={{
                    marginLeft: 9,
                    color: '#475569',
                    fontSize: 12,
                    lineHeight: 17,
                    fontWeight: '600',
                  }}
                >
                  Saving this section…
                </Text>
              </View>
            ) : null}

            {currentSectionId === 1 ? (
              <>
                <AgencyInformationCard
                  agencies={agencyData?.agencies ?? []}
                  agencyAddress={agencyAddress}
                  canEditAgencyAddress={!patientDraft.epcrId}
                  canChooseAgency={
                    Boolean(agencyData?.canChooseAgency) &&
                    !patientDraft.epcrId &&
                    !patientDraft.isSaving
                  }
                  error={agencyInitialization.error}
                  isLoading={agencyInitialization.isLoading}
                  onAgencyAddressChange={address => {
                    if (selectedAgency) {
                      setAgencyAddressOverride({
                        agencyId: selectedAgency.id,
                        value: address,
                      });
                    }
                    patientDraft.clearError();
                  }}
                  onRetry={agencyInitialization.retry}
                  onSelectAgency={agencyId => {
                    setSelectedAgencyId(agencyId);
                    patientDraft.clearError();
                  }}
                  selectedAgency={selectedAgency}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{
                    disabled: !selectedAgency || agencyInitialization.isLoading,
                  }}
                  disabled={!selectedAgency || agencyInitialization.isLoading}
                  onPress={() => setCurrentSectionId(2)}
                  style={{
                    minHeight: 50,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 14,
                    backgroundColor:
                      !selectedAgency || agencyInitialization.isLoading
                        ? '#94a3b8'
                        : '#073fd6',
                    marginTop: 12,
                  }}
                >
                  <Text
                    style={{
                      color: '#ffffff',
                      fontSize: 14,
                      lineHeight: 19,
                      fontWeight: '700',
                    }}
                  >
                    Continue to Patient Information
                  </Text>
                </Pressable>
              </>
            ) : currentSectionId === 2 ? (
              <PatientInformationForm
                agency={selectedAgency}
                error={patientDraft.error}
                isDraftCreated={Boolean(patientDraft.epcrId)}
                isSaving={patientDraft.isSaving}
                savingAction={patientDraft.savingAction}
                onChange={(field, value) => {
                  patientDraft.updateField(field, value);
                  markSubmissionDirty();
                }}
                onChooseAgency={() => setCurrentSectionId(1)}
                onPunchTreatmentTime={patientDraft.setPunchedTreatmentTime}
                onSave={() =>
                  void patientDraft.savePatientInformation(
                    agencyForDraft,
                    agencyData?.canChooseAgency ?? false,
                    'save',
                  )
                }
                onSaveAndNext={() => void savePatientInformationAndContinue()}
                patient={patientDraft.patient}
                savedMessage={patientDraft.savedMessage}
              />
            ) : currentSectionId === 3 ? (
              <IdInsuranceForm
                draft={idInsuranceDraft}
                onBack={() => setCurrentSectionId(2)}
                onChange={draft => {
                  setIdInsuranceDraft(draft);
                  setIdInsuranceSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveIdInsurance(false)}
                onSaveAndNext={() => saveIdInsurance(true)}
                savedMessage={idInsuranceSavedMessage}
              />
            ) : currentSectionId === 4 ? (
              <TransportDetailsForm
                draft={transportDetailsDraft}
                onBack={() => setCurrentSectionId(3)}
                onChange={draft => {
                  setTransportDetailsDraft(draft);
                  setTransportSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveTransportDetails(false)}
                onSaveAndNext={() => saveTransportDetails(true)}
                savedMessage={transportSavedMessage}
              />
            ) : currentSectionId === 5 ? (
              <ChiefComplaintDetailsForm
                draft={chiefComplaintDetailsDraft}
                onBack={() => setCurrentSectionId(4)}
                onChange={draft => {
                  setChiefComplaintDetailsDraft(draft);
                  setChiefComplaintSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveChiefComplaintDetails(false)}
                onSaveAndNext={() => saveChiefComplaintDetails(true)}
                savedMessage={chiefComplaintSavedMessage}
              />
            ) : currentSectionId === 6 ? (
              <MedicationsHistoryForm
                draft={medicationsHistoryDraft}
                onBack={() => setCurrentSectionId(5)}
                onChange={draft => {
                  setMedicationsHistoryDraft(draft);
                  setMedicationsHistorySavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveMedicationsHistory(false)}
                onSaveAndNext={() => saveMedicationsHistory(true)}
                savedMessage={medicationsHistorySavedMessage}
              />
            ) : currentSectionId === 7 ? (
              <VitalsExaminationForm
                draft={vitalsExaminationDraft}
                onBack={() => setCurrentSectionId(6)}
                onChange={draft => {
                  setVitalsExaminationDraft(draft);
                  setVitalsExaminationSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveVitalsExamination(false)}
                onSaveAndNext={() => saveVitalsExamination(true)}
                savedMessage={vitalsExaminationSavedMessage}
              />
            ) : currentSectionId === 8 ? (
              <BodyAssessmentForm
                draft={bodyAssessmentDraft}
                onBack={() => setCurrentSectionId(7)}
                onChange={draft => {
                  setBodyAssessmentDraft(draft);
                  setBodyAssessmentSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveBodyAssessment(false)}
                onSaveAndNext={() => saveBodyAssessment(true)}
                savedMessage={bodyAssessmentSavedMessage}
              />
            ) : currentSectionId === 9 ? (
              <TreatmentEquipmentForm
                draft={treatmentEquipmentDraft}
                onBack={() => setCurrentSectionId(8)}
                onChange={draft => {
                  setTreatmentEquipmentDraft(draft);
                  setTreatmentEquipmentSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveTreatmentEquipment(false)}
                onSaveAndNext={() => saveTreatmentEquipment(true)}
                savedMessage={treatmentEquipmentSavedMessage}
              />
            ) : currentSectionId === 10 ? (
              <HqPartialPaymentForm
                draft={hqPartialPaymentDraft}
                savedDraft={hqPartialPaymentSavedDraft}
                onBack={() => setCurrentSectionId(9)}
                onChange={draft => {
                  setHqPartialPaymentDraft(draft);
                  setHqPartialPaymentSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveHqPartialPayment(false)}
                onSaveAndNext={() => saveHqPartialPayment(true)}
                onSendSummaryEmail={sendPaymentSummaryEmail}
                savedMessage={hqPartialPaymentSavedMessage}
              />
            ) : currentSectionId === 11 ? (
              <DocumentsClaimFormsForm
                draft={documentsClaimFormsDraft}
                onBack={() => setCurrentSectionId(10)}
                onChange={draft => {
                  setDocumentsClaimFormsDraft(draft);
                  setDocumentsClaimFormsSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={() => saveDocumentsClaimForms(false)}
                onSaveAndNext={() => saveDocumentsClaimForms(true)}
                savedMessage={documentsClaimFormsSavedMessage}
              />
            ) : currentSectionId === 12 ? (
              <PatientSignaturesForm
                draft={patientSignaturesDraft}
                onBack={() => setCurrentSectionId(11)}
                onChange={draft => {
                  setPatientSignaturesDraft(draft);
                  setPatientSignaturesSavedMessage(null);
                  markSubmissionDirty();
                }}
                onSave={imageData => {
                  setPatientSignatureImageData(imageData);
                  savePatientSignatures(false, imageData);
                }}
                onSaveAndNext={imageData => {
                  setPatientSignatureImageData(imageData);
                  savePatientSignatures(true, imageData);
                }}
                savedMessage={patientSignaturesSavedMessage}
              />
            ) : currentSectionId === 13 ? (
              <ProviderSignaturesForm
                draft={providerSignaturesDraft}
                isFinalizing={isPreparingSubmission}
                onBack={() => setCurrentSectionId(12)}
                onChange={draft => {
                  setProviderSignaturesDraft(draft);
                  setProviderSignaturesSavedMessage(null);
                  markSubmissionDirty();
                }}
                onFinalSubmit={(providerImageData, driverImageData) => {
                  setProviderSignatureImageData(providerImageData);
                  setDriverSignatureImageData(driverImageData);
                  void prepareSubmission({
                    signatures: {
                      provider: providerImageData,
                      driver: driverImageData,
                    },
                    navigateToFinalStep: true,
                  });
                }}
                onSave={(providerImageData, driverImageData) => {
                  setProviderSignatureImageData(providerImageData);
                  setDriverSignatureImageData(driverImageData);
                  saveProviderSignatures(providerImageData, driverImageData);
                }}
                onPreview={(providerImageData, driverImageData) => {
                  setProviderSignatureImageData(providerImageData);
                  setDriverSignatureImageData(driverImageData);
                  setIsPreviewVisible(true);
                }}
                savedMessage={providerSignaturesSavedMessage}
              />
            ) : (
              <SubmitToOperationsForm
                error={submissionError}
                hasMore={hasMorePatientMatches}
                isPreparing={isPreparingSubmission}
                isSubmitting={isSubmitting}
                linkedCall={linkedCall}
                matches={patientMatches}
                onLoadPage={pageStart => void loadPatientMatchPage(pageStart)}
                onPrepare={() => void prepareSubmission()}
                onSelectPatient={setSelectedPatientMatchId}
                onSubmit={() => void submitPreparedReport()}
                outcomeUnknown={submissionOutcomeUnknown}
                pageStartRecord={patientMatchPageStart}
                selectedPatientId={selectedPatientMatchId}
                status={submissionStatus}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <EPCRPreviewModal
        onClose={() => setIsPreviewVisible(false)}
        rows={previewRows}
        visible={isPreviewVisible}
      />
    </View>
  );
}

export default EpcrScreen;
