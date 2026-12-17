import {
  ApiError,
  getJson,
  postForm,
  postMultipart,
  requestHandlerUrl,
  type ApiRecord,
  type UploadAsset,
} from '../../../shared/api/apiClient';
import { API_CONFIG } from '../../../shared/config/apiConfig';
import type {
  EpcrAgency,
  EpcrAgencyInitialization,
  BodyAssessmentDraft,
  ChiefComplaintDetailsDraft,
  DocumentsClaimFormsDraft,
  HqPartialPaymentDraft,
  IdInsuranceDraft,
  IdInsuranceImage,
  MedicationsHistoryDraft,
  PatientInformationDraft,
  PatientSignaturesDraft,
  PunchTimeMetadata,
  ProviderSignaturesDraft,
  TransportDetailsDraft,
  TreatmentEquipmentDraft,
  UploadedDocumentReference,
  VitalsExaminationDraft,
} from '../types/epcrTypes';

function readString(record: ApiRecord, key: string) {
  const value = record[key];
  return value === null || value === undefined ? '' : String(value).trim();
}

function buildAgencyAddress(agency: ApiRecord) {
  const completeAddress =
    readString(agency, 'CustomerFullAddress') ||
    readString(agency, 'ClientAddress');
  if (completeAddress) return completeAddress;

  const addressLines = [
    'AgencyAddress',
    'AddressLine2',
    'AddressLine3',
    'AddressLine4',
  ]
    .map(key => readString(agency, key))
    .filter((value, index, values) => {
      return (
        Boolean(value) &&
        values.findIndex(item => item.toLowerCase() === value.toLowerCase()) ===
          index
      );
    });

  const cityState = [
    readString(agency, 'CustomerCity'),
    readString(agency, 'CustomerState'),
  ]
    .filter(Boolean)
    .join(', ');
  const locality = [cityState, readString(agency, 'CustomerZipCode')]
    .filter(Boolean)
    .join(' ');

  if (locality) addressLines.push(locality);
  const country = readString(agency, 'Country');
  if (country) addressLines.push(country);

  return addressLines.join('\n');
}

function toAgency(value: unknown): EpcrAgency | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }

  const record = value as ApiRecord;
  const id = readString(record, 'CustomerID');
  if (!id || Number(id) <= 0) return null;

  const logoPath = readString(record, 'AgencyLogo');
  const logoUri = logoPath
    ? `${
        API_CONFIG.origin
      }/DocumentViewerDetails.ashx?filepath=${encodeURIComponent(logoPath)}`
    : null;

  return {
    id,
    name:
      readString(record, 'AgencyName') ||
      readString(record, 'CustomerName') ||
      `Agency ${id}`,
    address: buildAgencyAddress(record),
    logoUri,
  };
}

export async function getEPCRAgencyInitialization(): Promise<EpcrAgencyInitialization> {
  const records = await getJson(requestHandlerUrl('GetEPCRAgencyDetails'));
  const response = records[0];

  if (!response || String(response.result) !== '0') {
    const message = String(response?.message ?? '').trim();
    throw new ApiError(message || 'Agency information could not be loaded.');
  }

  const data = Array.isArray(response.data) ? response.data : [];
  const agencies = data
    .map(toAgency)
    .filter((agency): agency is EpcrAgency => agency !== null);
  const canChooseAgency = Number(response.roleId) === 0;

  return {
    agencies,
    canChooseAgency,
    selectedAgencyId: canChooseAgency ? null : agencies[0]?.id ?? null,
  };
}

export type EPCRPatientDraftRecord = {
  epcrId: number;
  epcrNumber: string;
  patientName: string;
  dateOfBirth: string;
  treatmentDate: string;
  status: string;
  currentSection: string;
  lastUpdated: string;
};

function readFirstString(record: ApiRecord, keys: string[]) {
  for (const key of keys) {
    const value = readString(record, key);
    if (value) return value;
  }
  return '';
}

function getListData(response: ApiRecord | undefined, label: string) {
  if (!response || String(response.result) !== '0') {
    throw new ApiError(
      responseMessage(response, `${label} could not be loaded.`),
    );
  }
  const data = response.data;
  if (!Array.isArray(data)) {
    throw new ApiError(`${label} returned an unexpected response.`);
  }
  return data.filter(
    (item): item is ApiRecord =>
      typeof item === 'object' && item !== null && !Array.isArray(item),
  );
}

function readEPCRId(record: ApiRecord) {
  const id = Number(readFirstString(record, ['EPCRId', 'EPCRID', 'ePCRId']));
  return Number.isFinite(id) && id > 0 ? id : 0;
}

function readEPCRPatientName(record: ApiRecord) {
  return (
    readFirstString(record, ['PatientName', 'FullName']) ||
    [
      readFirstString(record, ['FirstName', 'PatientFirstName']),
      readFirstString(record, ['MiddleName', 'PatientMiddleName']),
      readFirstString(record, ['LastName', 'PatientLastName']),
    ]
      .filter(Boolean)
      .join(' ')
  );
}

export async function getEPCRPatientDraftList(
  archived = false,
): Promise<EPCRPatientDraftRecord[]> {
  const handler = archived
    ? 'GetEPCRArchivedDraftList'
    : 'GetEPCRPatientDraftList';
  const response = (await getJson(requestHandlerUrl(handler)))[0];
  return getListData(response, archived ? 'Archived drafts' : 'Patient drafts')
    .map(record => ({
      epcrId: readEPCRId(record),
      epcrNumber:
        readFirstString(record, [
          'EPCRNumber',
          'EPCRNo',
          'ReportNumber',
          'EPCRDisplayNumber',
        ]) || `ePCR ${readEPCRId(record) || ''}`.trim(),
      patientName: readEPCRPatientName(record) || 'Patient details not entered',
      dateOfBirth: readFirstString(record, ['DateOfBirth', 'DOB']),
      treatmentDate: readFirstString(record, [
        'TreatmentDate',
        'DateOfService',
      ]),
      status: readFirstString(record, ['Status', 'EPCRStatus']) || 'Draft',
      currentSection: readFirstString(record, [
        'CurrentSection',
        'CurrentSectionLabel',
        'CompletedSectionText',
      ]),
      lastUpdated: readFirstString(record, [
        'LastUpdated',
        'UpdatedOn',
        'ModifiedDate',
      ]),
    }))
    .filter(record => record.epcrId > 0);
}

async function updateEPCRDraftArchiveState(
  epcrId: number,
  handler: 'ArchiveEPCRDraft' | 'RestoreEPCRDraft',
) {
  const response = (
    await postForm(requestHandlerUrl(handler), { EPCRId: epcrId })
  )[0];
  if (!response || String(response.result) !== '0') {
    throw new ApiError(
      responseMessage(
        response,
        handler === 'ArchiveEPCRDraft'
          ? 'The draft could not be archived.'
          : 'The draft could not be restored.',
      ),
    );
  }
}

export function archiveEPCRDraft(epcrId: number) {
  return updateEPCRDraftArchiveState(epcrId, 'ArchiveEPCRDraft');
}

export function restoreEPCRDraft(epcrId: number) {
  return updateEPCRDraftArchiveState(epcrId, 'RestoreEPCRDraft');
}

export async function createEPCRDraft(
  agency: EpcrAgency,
  canChooseAgency: boolean,
  requestId: string,
) {
  const agencyAddress = agency.address.trim();
  if (!agencyAddress || agencyAddress.length > 1000) {
    throw new ApiError(
      'Enter a valid agency address (maximum 1000 characters).',
    );
  }

  const response = (
    await postForm(requestHandlerUrl('CreateEPCRForAgency'), {
      RequestID: requestId,
      AgencyJson: JSON.stringify({ AgencyAddress: agencyAddress }),
      ...(canChooseAgency ? { CustomerID: agency.id } : {}),
    })
  )[0];

  const epcrId = Number(response?.EPCRId ?? 0);
  if (
    !response ||
    String(response.result) !== '0' ||
    !Number.isFinite(epcrId) ||
    epcrId <= 0
  ) {
    throw new ApiError(
      String(response?.message ?? '').trim() ||
        'The ePCR draft could not be created.',
    );
  }

  return epcrId;
}

export async function saveEPCRPatientInformation(
  epcrId: number,
  patient: PatientInformationDraft,
  punchTimeMetadata: PunchTimeMetadata | null,
  skipValidation: boolean,
) {
  const response = (
    await postForm(requestHandlerUrl('SaveEPCRPatientInformation'), {
      EPCRId: epcrId,
      SkipValidation: skipValidation ? '1' : '0',
      PatientId: 0,
      FirstName: patient.firstName.trim(),
      MiddleName: patient.middleName.trim(),
      LastName: patient.lastName.trim(),
      DateOfBirth: patient.dateOfBirth.trim(),
      Sex: patient.sex,
      PrimaryPhone: patient.primaryPhone.trim(),
      SecondaryPhone: patient.secondaryPhone.trim(),
      TreatmentDate: patient.treatmentDate.trim(),
      TreatmentTime: patient.treatmentTime.trim(),
      TreatmentTimeZoneJson: JSON.stringify(punchTimeMetadata),
      Address: patient.address.trim(),
      City: patient.city.trim(),
      State: patient.state.trim(),
      ZipCode: patient.zipCode.trim(),
      Country: patient.country.trim(),
      CountryCode: '',
      EmailAddress: patient.emailAddress.trim(),
      Language: patient.language,
      InterpreterNeeded:
        patient.interpreterNeeded === 'Yes'
          ? '1'
          : patient.interpreterNeeded === 'No'
          ? '0'
          : '',
      GuardianName: '',
      GuardianDateOfBirth: '',
      GuardianAddressSameAsPatient: '',
      GuardianAddress: '',
    })
  )[0];

  const returnedEPCRId = Number(response?.EPCRId ?? 0);
  if (
    !response ||
    String(response.result) !== '0' ||
    !Number.isFinite(returnedEPCRId) ||
    returnedEPCRId <= 0
  ) {
    throw new ApiError(
      String(response?.message ?? '').trim() ||
        'Patient information could not be saved.',
    );
  }

  return returnedEPCRId;
}

function responseMessage(response: ApiRecord | undefined, fallback: string) {
  const message = String(response?.message ?? '').trim();
  return message || fallback;
}

async function saveJsonSection(
  epcrId: number,
  handler: string,
  payloadField: string,
  payload: unknown,
  label: string,
) {
  const response = (
    await postForm(requestHandlerUrl(handler), {
      EPCRId: epcrId,
      [payloadField]: JSON.stringify(payload),
    })
  )[0];
  const returnedId = Number(response?.EPCRId ?? 0);

  if (
    !response ||
    String(response.result) !== '0' ||
    !Number.isSafeInteger(returnedId) ||
    returnedId !== epcrId
  ) {
    throw new ApiError(
      responseMessage(response, `${label} could not be saved.`),
    );
  }

  return returnedId;
}

function uploadReference(
  response: ApiRecord | undefined,
  fallbackName: string,
) {
  const path = readString(response ?? {}, 'path');
  if (!path || String(response?.result ?? '') === '1') {
    throw new ApiError(
      responseMessage(response, 'The document upload failed.'),
    );
  }

  return {
    path,
    name: readString(response ?? {}, 'name') || fallbackName,
    size: readString(response ?? {}, 'size'),
  } satisfies UploadedDocumentReference;
}

function assertSupportedImage(file: IdInsuranceImage) {
  const extension = file.fileName.split('.').pop()?.toLowerCase();
  if (
    (extension !== 'jpg' && extension !== 'jpeg' && extension !== 'png') ||
    (file.mimeType !== 'image/jpeg' && file.mimeType !== 'image/png')
  ) {
    throw new ApiError('Choose a JPEG or PNG image for this document.');
  }
  if (
    file.fileSize !== undefined &&
    (file.fileSize <= 0 || file.fileSize > 10 * 1024 * 1024)
  ) {
    throw new ApiError('The document image must be 10 MB or smaller.');
  }
}

function isValidNonFutureDate(value: string) {
  const match =
    /^(?:(\d{1,2})\/(\d{1,2})\/(\d{4})|(\d{4})-(\d{1,2})-(\d{1,2}))$/.exec(
      value.trim(),
    );
  if (!match) return false;
  const month = Number(match[1] || match[5]);
  const day = Number(match[2] || match[6]);
  const year = Number(match[3] || match[4]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date <= today;
}

async function uploadEPCRDocument(file: IdInsuranceImage) {
  assertSupportedImage(file);
  const result = (
    await postMultipart(requestHandlerUrl('uploadfile'), {}, 'file', {
      uri: file.uri,
      name: file.fileName,
      type: file.mimeType,
      size: file.fileSize,
    })
  )[0];
  return uploadReference(result, file.fileName);
}

export async function saveEPCRIdInsurance(
  epcrId: number,
  draft: IdInsuranceDraft,
) {
  const documentKeys = {
    idFront: 'IDFront',
    idBack: 'IDBack',
    passport: 'Passport',
    primaryInsuranceFront: 'PrimaryInsuranceFront',
    primaryInsuranceBack: 'PrimaryInsuranceBack',
    secondaryInsuranceFront: 'SecondaryInsuranceFront',
    secondaryInsuranceBack: 'SecondaryInsuranceBack',
    travelInsurance: 'TravelInsurance',
  } as const;
  const savedDocuments = { ...draft.documents };
  const documentPayload: Record<string, UploadedDocumentReference | null> = {
    IDFront: null,
    IDBack: null,
    Passport: null,
    PrimaryInsuranceFront: null,
    PrimaryInsuranceBack: null,
    SecondaryInsuranceFront: null,
    SecondaryInsuranceBack: null,
    TravelInsurance: null,
  };

  for (const [draftKey, apiKey] of Object.entries(documentKeys) as Array<
    [
      keyof typeof documentKeys,
      (typeof documentKeys)[keyof typeof documentKeys],
    ]
  >) {
    const image = draft.documents[draftKey];
    if (!image) continue;
    const uploaded =
      image.uploadedDocument ?? (await uploadEPCRDocument(image));
    savedDocuments[draftKey] = { ...image, uploadedDocument: uploaded };
    documentPayload[apiKey] = uploaded;
  }

  const payload = {
    ...documentPayload,
    InsuranceNameNoCard: draft.insuranceNameNoCard.trim(),
    PrimaryPolicyPatientIsSubscriber: draft.primarySubscriber,
    PrimarySubscriberName: '',
    PrimarySubscriberDateOfBirth: '',
    PrimarySubscriberPhone: '',
    PrimarySubscriberAddress: '',
    PrimarySubscriberCity: '',
    PrimarySubscriberState: '',
    PrimarySubscriberCountry: '',
    PrimarySubscriberCountryCode: '',
    PrimarySubscriberPostalCode: '',
  };

  await saveJsonSection(
    epcrId,
    'SaveEPCRIDInsurance',
    'IDInsuranceJson',
    payload,
    'ID & Insurance',
  );

  return { ...draft, documents: savedDocuments };
}

export async function saveEPCRTransportDetails(
  epcrId: number,
  draft: TransportDetailsDraft,
) {
  const starting = draft.startingMileage.trim();
  const ending = draft.endingMileage.trim();
  const mileagePattern = /^(?:\d+(?:\.\d*)?|\.\d+)$/;
  const validStarting =
    !starting ||
    (mileagePattern.test(starting) && Number.isFinite(Number(starting)));
  const validEnding =
    !ending || (mileagePattern.test(ending) && Number.isFinite(Number(ending)));
  if (!validStarting) {
    throw new ApiError('Starting mileage must be a non-negative number.');
  }
  if (!validEnding) {
    throw new ApiError('Ending mileage must be a non-negative number.');
  }
  if (starting && ending && Number(ending) < Number(starting)) {
    throw new ApiError('Ending mileage cannot be less than starting mileage.');
  }

  await saveJsonSection(
    epcrId,
    'SaveEPCRTransportDetails',
    'TransportDetailsJson',
    {
      PickupAddress: draft.pickUpAddress.trim(),
      HospitalDestination: draft.hospitalDestination.trim(),
      StartingMileage: draft.startingMileage.trim(),
      EndingMileage: draft.endingMileage.trim(),
      MileageUnit: draft.mileageUnit,
      DispatchTime: draft.times.dispatch,
      OnSceneTime: draft.times.onScene,
      LeavingSceneTime: draft.times.leavingScene,
      ArrivedHospitalTime: draft.times.arrivedAtHospital,
      AvailableTime: draft.times.available,
      PunchTimeZones: {
        DispatchTime: null,
        OnSceneTime: null,
        LeavingSceneTime: null,
        ArrivedHospitalTime: null,
        AvailableTime: null,
      },
    },
    'Transport Details',
  );
}

export async function saveEPCRChiefComplaintDetails(
  epcrId: number,
  draft: ChiefComplaintDetailsDraft,
) {
  const injury = draft.category === 'Injury';
  await saveJsonSection(
    epcrId,
    'SaveEPCRIllnessInjury',
    'IllnessInjuryJson',
    {
      Mode: injury ? 'injury' : 'illness',
      ChiefComplaint: draft.chiefComplaint.trim(),
      Injury: {
        InjuryDate: draft.dateOfInjury,
        InjuryTime: draft.timeOfInjury,
        TimeZoneMetadata: null,
        PlaceOfInjury: draft.placeOfInjury.trim(),
        InjuryTypes: draft.injuryTypes,
        OtherInjuryType: '',
        Causes: draft.injuryCauses,
        Narrative: draft.injuryNarrative.trim(),
      },
      Illness: {
        OnsetDate: draft.dateOfOnset,
        OnsetTime: draft.timeOfOnset,
        TimeZoneMetadata: null,
        PrimarySymptoms: draft.primarySymptoms.trim(),
        IllnessTypes: draft.illnessTypes,
        OtherIllnessType: '',
        Narrative: draft.illnessNarrative.trim(),
      },
    },
    'Chief Complaint & Details',
  );
}

export async function saveEPCRMedicationsHistory(
  epcrId: number,
  draft: MedicationsHistoryDraft,
) {
  return saveJsonSection(
    epcrId,
    'SaveEPCRMedicationsHistory',
    'MedicationsHistoryJson',
    {
      Medications: draft.medications.trim(),
      Allergies: draft.allergies.trim(),
      MedicalHistory: draft.medicalHistory.trim(),
    },
    'Medications & History',
  );
}

export async function saveEPCRVitalsExamination(
  epcrId: number,
  draft: VitalsExaminationDraft,
) {
  const toAssessment = (
    observation: VitalsExaminationDraft['observations'][number],
  ) => ({
    Time: observation.time,
    BloodPressure: observation.bloodPressure.trim(),
    Pulse: observation.pulse.trim(),
    Temperature: observation.temperature.trim(),
    Respiration: observation.respiration.trim(),
    Height: observation.height.trim(),
    Weight: observation.weight.trim(),
    HeadNeck: observation.systems.headNeck,
    EyesPupils: observation.systems.eyesPupils,
    ChestLungs: observation.systems.chestLungs,
    Extremities: observation.systems.extremities,
    Neurological: observation.systems.neurological,
    GeneralAppearance: observation.generalAppearance,
    AdditionalFindings: observation.additionalFindings.trim(),
  });

  await saveJsonSection(
    epcrId,
    'SaveEPCRVitalsExamination',
    'VitalsExaminationJson',
    {
      Examination1: toAssessment(draft.observations[0]),
      Examination2: toAssessment(draft.observations[1]),
    },
    'Vitals & Examination',
  );
}

export async function saveEPCRBodyAssessment(
  epcrId: number,
  draft: BodyAssessmentDraft,
) {
  const assessments = draft.assessments
    .filter(item => item.primaryBodyPart || item.painScale || item.notes.trim())
    .map(item => ({
      BodyPart: item.primaryBodyPart,
      PainScale: item.painScale,
      MarkingNotes: item.notes.trim(),
    }));
  const bodyParts = assessments
    .map(item => item.BodyPart)
    .filter((part, index, list) => part && list.indexOf(part) === index);

  await saveJsonSection(
    epcrId,
    'SaveEPCRBodyAssessment',
    'BodyAssessmentJson',
    {
      Body: {
        Assessments: assessments,
        PrimaryBodyParts: bodyParts,
        PrimaryBodyPart: bodyParts[0] ?? '',
        DetectedBodyPart: '',
        PainScale: assessments[0]?.PainScale ?? '',
        MarkingNotes: assessments[0]?.MarkingNotes ?? '',
        MarkingImage: '',
      },
    },
    'Body Assessment',
  );
}

export async function saveEPCRTreatmentEquipment(
  epcrId: number,
  draft: TreatmentEquipmentDraft,
) {
  await saveJsonSection(
    epcrId,
    'SaveEPCRChiefComplaintTreatment',
    'ChiefComplaintTreatmentJson',
    {
      TreatmentsProvided: draft.treatments,
      MedicationAdministrations: [],
      IVPumpAdministrations: [],
      EquipmentUsed: draft.equipment,
      OtherEquipmentUsed: draft.otherEquipment.trim(),
      EKGSlipDocument: null,
      EKGSlipDocumentMetadata: null,
    },
    'Treatment & Equipment',
  );
}

export async function uploadEPCRHQPaymentDocument(
  epcrId: number,
  paymentDraftId: string,
  file: UploadAsset,
) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (
    (extension !== 'jpg' && extension !== 'jpeg' && extension !== 'png') ||
    (file.type !== 'image/jpeg' && file.type !== 'image/png')
  ) {
    throw new ApiError('Choose a JPEG or PNG payment document.');
  }
  if (
    file.size !== undefined &&
    (file.size <= 0 || file.size > 10 * 1024 * 1024)
  ) {
    throw new ApiError('The payment document must be 10 MB or smaller.');
  }

  const response = (
    await postMultipart(
      requestHandlerUrl('UploadEPCRHQPaymentDocument'),
      { EPCRId: epcrId, paymentDraftId },
      'file',
      file,
    )
  )[0];
  const uploaded = uploadReference(response, file.name);
  if (uploaded.path.length > 4096 || /[|\x00-\x1F\x7F]/.test(uploaded.path)) {
    throw new ApiError('The payment document reference is invalid.');
  }
  try {
    decodeURIComponent(uploaded.path);
  } catch {
    throw new ApiError('The payment document reference is invalid.');
  }
  return uploaded;
}

export async function saveEPCRHQPartialPayment(
  epcrId: number,
  draft: HqPartialPaymentDraft,
) {
  if (draft.payments.length > 10) {
    throw new ApiError('A maximum of 10 payment rows is supported.');
  }

  const signaturePattern = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;
  for (const [index, payment] of draft.payments.entries()) {
    const rowHasData = Boolean(
      payment.paymentDate ||
        payment.amount ||
        payment.patientSignatureImageData ||
        payment.providerSignatureImageData ||
        payment.creditCardInPatientName ||
        payment.paymentTakenOn ||
        payment.paymentDocument,
    );
    if (!rowHasData) continue;

    const rowPrefix = `Payment ${String(index + 1).padStart(2, '0')}: `;
    if (!isValidNonFutureDate(payment.paymentDate)) {
      throw new ApiError(
        `${rowPrefix}enter a valid payment date that is not in the future.`,
      );
    }
    if (
      !/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(payment.amount.trim()) ||
      !Number.isFinite(Number(payment.amount)) ||
      Number(payment.amount) < 0 ||
      Number(payment.amount) > 9999999999.99
    ) {
      throw new ApiError(
        `${rowPrefix}enter a valid amount with up to two decimal places.`,
      );
    }
    if (!signaturePattern.test(payment.patientSignatureImageData)) {
      throw new ApiError(
        `${rowPrefix}capture the patient's physical signature.`,
      );
    }
    if (
      !payment.patientSignatureAcknowledged ||
      !payment.patientSignatureName.trim()
    ) {
      throw new ApiError(
        `${rowPrefix}confirm the patient's signature and enter their name.`,
      );
    }
    if (!signaturePattern.test(payment.providerSignatureImageData)) {
      throw new ApiError(
        `${rowPrefix}capture the provider's physical signature.`,
      );
    }
    if (
      !payment.providerSignatureAcknowledged ||
      !payment.providerSignatureName.trim()
    ) {
      throw new ApiError(
        `${rowPrefix}confirm the provider's signature and enter their name.`,
      );
    }
  }

  const payments: Array<Record<string, unknown>> = [];
  const savedDraft = { ...draft, payments: [...draft.payments] };

  for (let index = 0; index < draft.payments.length; index += 1) {
    const payment = draft.payments[index];
    let document = payment.paymentDocument;
    if (document && !document.uploadedDocument) {
      const uploaded = await uploadEPCRHQPaymentDocument(epcrId, payment.id, {
        uri: document.uri,
        name: document.fileName,
        type: document.mimeType,
        size: document.fileSize,
      });
      document = { ...document, uploadedDocument: uploaded };
      savedDraft.payments[index] = { ...payment, paymentDocument: document };
    }

    const fileReference = document?.uploadedDocument;
    const hasPaymentData = Boolean(
      payment.paymentDate ||
        payment.amount ||
        payment.patientSignatureImageData ||
        payment.providerSignatureImageData ||
        payment.patientSignatureName ||
        payment.providerSignatureName ||
        fileReference ||
        payment.creditCardInPatientName ||
        payment.paymentTakenOn,
    );
    if (!hasPaymentData) continue;

    payments.push({
      paymentDraftId: payment.id,
      paymentDate: payment.paymentDate.trim(),
      amount: payment.amount.trim(),
      currency: 'USD',
      cardholderIsPatient:
        payment.creditCardInPatientName === 'Yes'
          ? true
          : payment.creditCardInPatientName === 'No'
          ? false
          : null,
      paymentTakenOn: payment.paymentTakenOn || null,
      signature: {
        imageData: payment.patientSignatureImageData,
        acknowledged: payment.patientSignatureAcknowledged,
        signatureName: payment.patientSignatureName.trim(),
      },
      providerSignature: {
        imageData: payment.providerSignatureImageData,
        acknowledged: payment.providerSignatureAcknowledged,
        signatureName: payment.providerSignatureName.trim(),
      },
      paymentDocument: fileReference
        ? `-1|54|${fileReference.path}|${fileReference.size}|${fileReference.name}`
        : '',
      paymentDocumentMetadata: fileReference ?? null,
    });
  }

  await saveJsonSection(
    epcrId,
    'SaveEPCRHQPaymentDetails',
    'HQPaymentDetailsJson',
    { payments, currency: 'USD' },
    'HQ Partial Payment Details',
  );

  return savedDraft;
}

export async function saveEPCRDocumentsClaimForms(
  epcrId: number,
  draft: DocumentsClaimFormsDraft,
) {
  await saveJsonSection(
    epcrId,
    'SaveEPCRDocumentsClaimForms',
    'DocumentsClaimFormsJson',
    { Notes: draft.temporaryNotes.trim(), Documents: [], ClaimForms: [] },
    'Documents & Claim Forms',
  );
}

export async function saveEPCRPatientSignatures(
  epcrId: number,
  draft: PatientSignaturesDraft,
  physicalSignature: string,
) {
  await saveJsonSection(
    epcrId,
    'SaveEPCRPatientSignatures',
    'PatientSignaturesJson',
    {
      PatientGuardian: {
        TypedSignature: draft.typedSignature.trim(),
        SignatureDate: draft.signatureDate,
        PhysicalSignature: physicalSignature,
      },
    },
    'Patient Signatures',
  );
}

export async function saveEPCRProviderSignatures(
  epcrId: number,
  draft: ProviderSignaturesDraft,
  providerPhysicalSignature: string,
  driverPhysicalSignature: string,
) {
  const toParty = (
    party: ProviderSignaturesDraft['treatingProvider'],
    physicalSignature: string,
  ) => ({
    Name: party.name.trim(),
    TypedSignature: party.name.trim(),
    SignatureDate: party.date,
    LicenseNumber: party.licenseNumber.trim(),
    PhysicalSignature: physicalSignature,
  });

  await saveJsonSection(
    epcrId,
    'SaveEPCRProviderSignatures',
    'ProviderSignaturesJson',
    {
      Provider: toParty(draft.treatingProvider, providerPhysicalSignature),
      Driver: toParty(draft.driver, driverPhysicalSignature),
    },
    'Provider Signatures',
  );
}

export type EPCRPatientMatch = {
  patientId: number;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  maskedPhone: string;
  zipCode: string;
  customerId: string;
};

export async function getEPCRPossiblePatientMatches(
  epcrId: number,
  pageStartRecord: number,
  pageSize = 25,
) {
  const response = (
    await postForm(requestHandlerUrl('GetEPCRPossiblePatientMatches'), {
      EPCRId: epcrId,
      pageSize,
      pageStartRecord,
    })
  )[0];
  if (
    response &&
    String(response.result) !== '0' &&
    responseMessage(response, '') ===
      'Sufficient saved patient details are required to search for possible matches.'
  ) {
    return { matches: [], hasMore: false };
  }
  if (
    !response ||
    String(response.result) !== '0' ||
    !Array.isArray(response.data)
  ) {
    throw new ApiError(
      responseMessage(response, 'Patient matching could not be completed.'),
    );
  }

  const matches = response.data
    .filter(
      (value): value is ApiRecord =>
        typeof value === 'object' && value !== null && !Array.isArray(value),
    )
    .map(patient => ({
      patientId: Number(patient.PatientID ?? 0),
      firstName: readString(patient, 'FirstName'),
      middleName: readString(patient, 'MiddleName'),
      lastName: readString(patient, 'LastName'),
      dateOfBirth: readString(patient, 'DOB'),
      maskedPhone: readString(patient, 'MaskedPhone'),
      zipCode: readString(patient, 'ZIP'),
      customerId: readString(patient, 'CustomerID'),
    }))
    .filter(
      patient =>
        Number.isSafeInteger(patient.patientId) && patient.patientId > 0,
    );

  return {
    matches,
    hasMore: response.hasMore === true || String(response.hasMore) === 'true',
  };
}

export async function validateEPCRBeforeCall(epcrId: number) {
  const response = (
    await postForm(requestHandlerUrl('ValidateEPCRBeforeCall'), {
      EPCRId: epcrId,
    })
  )[0];
  if (!response || String(response.result) !== '0') {
    const error = new ApiError(
      responseMessage(response, 'The ePCR could not be validated.'),
    ) as ApiError & {
      invalidSectionId?: number;
    };
    const invalidSectionId = Number(response?.InvalidTab ?? 0);
    if (Number.isInteger(invalidSectionId) && invalidSectionId > 0) {
      error.invalidSectionId = invalidSectionId;
    }
    throw error;
  }
}

export async function createEPCRCall(
  epcrId: number,
  patientChoice: 'new' | 'existing',
  patientId: number,
) {
  let response: ApiRecord | undefined;
  try {
    response = (
      await postForm(requestHandlerUrl('CreateEPCRCall'), {
        EPCRId: epcrId,
        PatientChoice: patientChoice,
        PatientId: patientId,
      })
    )[0];
  } catch (error) {
    if (error instanceof ApiError) {
      (error as ApiError & { outcomeUnknown?: boolean }).outcomeUnknown = true;
    }
    throw error;
  }
  const callId = Number(response?.CallID ?? 0);
  const linkedPatientId = Number(response?.PatientId ?? 0);
  const callNumber = readString(response ?? {}, 'CallNo');

  if (
    !response ||
    String(response.result) !== '0' ||
    !Number.isSafeInteger(callId) ||
    callId <= 0 ||
    !Number.isSafeInteger(linkedPatientId) ||
    linkedPatientId <= 0 ||
    !callNumber
  ) {
    const error = new ApiError(
      responseMessage(
        response,
        'Call creation could not be confirmed. Reload the ePCR before retrying.',
      ),
    );
    if (response?.outcomeUnknown === true || String(response?.result) === '0') {
      (error as ApiError & { outcomeUnknown?: boolean }).outcomeUnknown = true;
    }
    throw error;
  }

  return { callId, patientId: linkedPatientId, callNumber };
}

export async function submitEPCRToOperations(epcrId: number) {
  let response: ApiRecord | undefined;
  try {
    response = (
      await postForm(requestHandlerUrl('SubmitEPCRToOperations'), {
        EPCRId: epcrId,
      })
    )[0];
  } catch (error) {
    if (error instanceof ApiError) {
      (error as ApiError & { outcomeUnknown?: boolean }).outcomeUnknown = true;
    }
    throw error;
  }
  if (!response || String(response.result) !== '0') {
    const error = new ApiError(
      responseMessage(
        response,
        'The ePCR could not be submitted. Reload and confirm its status before retrying.',
      ),
    );
    if (response?.outcomeUnknown === true) {
      (error as ApiError & { outcomeUnknown?: boolean }).outcomeUnknown = true;
    }
    throw error;
  }
}

export async function sendEPCRHQPaymentSummaryEmail(
  epcrId: number,
  recipientEmail: string,
  requestId: string,
) {
  const response = (
    await postForm(requestHandlerUrl('SendEPCRHQPaymentSummaryEmail'), {
      EPCRId: epcrId,
      recipientEmail,
      requestId,
    })
  )[0];
  if (
    !response ||
    String(response.result) !== '0' ||
    response.logUpdateFailed === true
  ) {
    throw new ApiError(
      responseMessage(
        response,
        'The email result could not be confirmed. Check the ePCR before retrying.',
      ),
    );
  }
  return responseMessage(
    response,
    'HQ Payment Details email sent successfully.',
  );
}
