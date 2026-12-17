import { useRef, useState } from 'react';

import { ApiError } from '../../../shared/api/apiClient';
import { createEPCRDraft, saveEPCRPatientInformation } from '../api/epcrApi';
import type {
  EpcrAgency,
  PatientInformationDraft,
  PatientInformationDraftField,
  PatientInformationSaveAction,
  PunchTimeMetadata,
} from '../types/epcrTypes';

const emptyPatientInformation: PatientInformationDraft = {
  firstName: '',
  middleName: '',
  lastName: '',
  dateOfBirth: '',
  sex: '',
  primaryPhone: '',
  secondaryPhone: '',
  language: '',
  treatmentDate: '',
  treatmentTime: '',
  address: '',
  city: '',
  state: '',
  country: '',
  zipCode: '',
  emailAddress: '',
  interpreterNeeded: '',
};

function createRequestId() {
  return `medx-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

function usePatientInformationDraft() {
  const [patient, setPatient] = useState(emptyPatientInformation);
  const [punchTimeMetadata, setPunchTimeMetadata] =
    useState<PunchTimeMetadata | null>(null);
  const [epcrId, setEpcrId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savingAction, setSavingAction] =
    useState<PatientInformationSaveAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const isSavingRef = useRef(false);
  const createRequest = useRef<{ agencyId: string; requestId: string } | null>(
    null,
  );
  const newDraftRequest = useRef<{
    agencyId: string;
    requestId: string;
    replacingEPCRId: number | null;
  } | null>(null);

  function getCreateRequestId(agency: EpcrAgency) {
    if (
      !createRequest.current ||
      createRequest.current.agencyId !== agency.id
    ) {
      createRequest.current = {
        agencyId: agency.id,
        requestId: createRequestId(),
      };
    }
    return createRequest.current.requestId;
  }

  async function ensureEPCRDraft(agency: EpcrAgency, canChooseAgency: boolean) {
    if (epcrId) return epcrId;
    const createdEPCRId = await createEPCRDraft(
      agency,
      canChooseAgency,
      getCreateRequestId(agency),
    );
    setEpcrId(createdEPCRId);
    createRequest.current = null;
    return createdEPCRId;
  }

  async function createNewDraft(
    agency: EpcrAgency | null,
    canChooseAgency: boolean,
  ) {
    if (isSavingRef.current) return null;
    if (!agency) {
      setError('Select an ambulance agency before creating a new ePCR.');
      return null;
    }

    if (
      !newDraftRequest.current ||
      newDraftRequest.current.agencyId !== agency.id ||
      newDraftRequest.current.replacingEPCRId !== epcrId
    ) {
      newDraftRequest.current = {
        agencyId: agency.id,
        requestId: createRequestId(),
        replacingEPCRId: epcrId,
      };
    }

    setIsSaving(true);
    isSavingRef.current = true;
    setSavingAction('save');
    setError(null);
    setSavedMessage(null);

    try {
      const createdEPCRId = await createEPCRDraft(
        agency,
        canChooseAgency,
        newDraftRequest.current.requestId,
      );
      setPatient({ ...emptyPatientInformation });
      setPunchTimeMetadata(null);
      setEpcrId(createdEPCRId);
      setError(null);
      setSavedMessage('New ePCR draft created.');
      createRequest.current = null;
      newDraftRequest.current = null;
      return createdEPCRId;
    } catch (createError) {
      setError(
        createError instanceof ApiError
          ? createError.message
          : 'The new ePCR draft could not be created. Please try again.',
      );
      return null;
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
      setSavingAction(null);
    }
  }

  function updateField(field: PatientInformationDraftField, value: string) {
    setPatient(current => ({ ...current, [field]: value }));
    setError(null);
    setSavedMessage(null);
    if (field === 'treatmentTime') setPunchTimeMetadata(null);
  }

  function clearError() {
    setError(null);
  }

  function setPunchedTreatmentTime(value: string, metadata: PunchTimeMetadata) {
    setPatient(current => ({ ...current, treatmentTime: value }));
    setPunchTimeMetadata(metadata);
    setError(null);
    setSavedMessage(null);
  }

  async function savePatientInformation(
    agency: EpcrAgency | null,
    canChooseAgency: boolean,
    action: PatientInformationSaveAction,
  ) {
    if (isSavingRef.current) return null;
    if (!agency) {
      setError('Select an ambulance agency before saving this draft.');
      return null;
    }
    if (action === 'next') {
      if (!patient.firstName.trim()) {
        setError('First name is required before continuing.');
        return null;
      }
      if (!patient.lastName.trim()) {
        setError('Last name is required before continuing.');
        return null;
      }
      if (!patient.dateOfBirth.trim()) {
        setError('Date of birth is required before continuing.');
        return null;
      }
      if (!patient.treatmentDate.trim()) {
        setError('Date of treatment is required before continuing.');
        return false;
      }
    }
    if (
      patient.emailAddress.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patient.emailAddress.trim())
    ) {
      setError('Enter a valid email address or leave it blank.');
      return null;
    }

    setIsSaving(true);
    isSavingRef.current = true;
    setSavingAction(action);
    setError(null);
    setSavedMessage(null);

    try {
      const currentEPCRId = await ensureEPCRDraft(agency, canChooseAgency);

      const savedEPCRId = await saveEPCRPatientInformation(
        currentEPCRId,
        patient,
        punchTimeMetadata,
        action === 'save',
      );
      setEpcrId(savedEPCRId);
      setSavedMessage('Patient information saved.');
      return savedEPCRId;
    } catch (saveError) {
      setError(
        saveError instanceof ApiError
          ? saveError.message
          : 'The draft could not be saved. Please try again.',
      );
      return null;
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
      setSavingAction(null);
    }
  }

  return {
    patient,
    punchTimeMetadata,
    epcrId,
    isSaving,
    savingAction,
    error,
    savedMessage,
    createNewDraft,
    clearError,
    updateField,
    setPunchedTreatmentTime,
    savePatientInformation,
  };
}

export default usePatientInformationDraft;
