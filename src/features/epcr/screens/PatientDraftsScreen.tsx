import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import {
  archiveEPCRDraft,
  getEPCRPatientDraftList,
  restoreEPCRDraft,
  type EPCRPatientDraftRecord,
} from '../api/epcrApi';
import EPCRListPage from '../components/EPCRListPage';
import EPCRRecordCard from '../components/EPCRRecordCard';
import InlineNotice from '../../../shared/components/ui/InlineNotice';

type PatientDraftsScreenProps = {
  onBack: () => void;
  onNewEPCR: () => void;
};

function PatientDraftsScreen({ onBack, onNewEPCR }: PatientDraftsScreenProps) {
  const [isArchived, setIsArchived] = useState(false);
  const [records, setRecords] = useState<EPCRPatientDraftRecord[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busyRecordId, setBusyRecordId] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setError(null);
    void getEPCRPatientDraftList(isArchived)
      .then(result => {
        if (isCurrent) setRecords(result);
      })
      .catch(loadError => {
        if (isCurrent) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Patient drafts could not be loaded. Try again.',
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [isArchived, refreshKey]);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) return records;
    return records.filter(record => {
      return `${record.epcrNumber} ${record.patientName}`
        .toLowerCase()
        .includes(normalizedSearch);
    });
  }, [records, search]);

  async function changeArchiveState(record: EPCRPatientDraftRecord) {
    if (busyRecordId !== null) return;
    setBusyRecordId(record.epcrId);
    setError(null);
    try {
      if (isArchived) {
        await restoreEPCRDraft(record.epcrId);
      } else {
        await archiveEPCRDraft(record.epcrId);
      }
      setRecords(current =>
        current.filter(item => item.epcrId !== record.epcrId),
      );
    } catch (archiveError) {
      setError(
        archiveError instanceof Error
          ? archiveError.message
          : isArchived
          ? 'This draft could not be restored.'
          : 'This draft could not be archived.',
      );
    } finally {
      setBusyRecordId(null);
    }
  }

  return (
    <EPCRListPage
      headerContent={
        <View style={draftTabsStyle}>
          <DraftTab
            label="Active Drafts"
            onPress={() => setIsArchived(false)}
            selected={!isArchived}
          />
          <DraftTab
            label="Archived Drafts"
            onPress={() => setIsArchived(true)}
            selected={isArchived}
          />
        </View>
      }
      onBack={onBack}
      onNewEPCR={onNewEPCR}
      onRefresh={() => setRefreshKey(key => key + 1)}
      onSearchChange={setSearch}
      searchPlaceholder="Search by ePCR # or patient name"
      searchValue={search}
      subtitle="View or continue previously saved ePCR drafts."
      title="Patient Draft"
    >
      {error ? (
        <View style={{ marginBottom: 12 }}>
          <InlineNotice message={error} />
        </View>
      ) : null}

      {isLoading ? (
        <View style={loadingStyle}>
          <ActivityIndicator color="#073fd6" />
          <Text style={loadingTextStyle}>Loading patient drafts…</Text>
        </View>
      ) : error && records.length === 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setRefreshKey(key => key + 1)}
          style={emptyStateStyle}
        >
          <Text style={emptyTitleStyle}>Could not load drafts</Text>
          <Text style={emptyTextStyle}>Tap to try again.</Text>
        </Pressable>
      ) : filteredRecords.length === 0 ? (
        <View style={emptyStateStyle}>
          <Text style={emptyTitleStyle}>
            {search
              ? 'No matching drafts'
              : `No ${isArchived ? 'archived ' : ''}drafts`}
          </Text>
          <Text style={emptyTextStyle}>
            {search
              ? 'Try another ePCR number or patient name.'
              : 'Saved patient ePCR drafts will appear here.'}
          </Text>
        </View>
      ) : (
        <>
          <View style={listHeadingStyle}>
            <Text style={listHeadingTitleStyle}>
              {isArchived ? 'Archived drafts' : 'Drafts'}
            </Text>
            <Text style={listCountStyle}>
              {filteredRecords.length}{' '}
              {filteredRecords.length === 1 ? 'record' : 'records'}
            </Text>
          </View>
          {filteredRecords.map(record => (
            <EPCRRecordCard
              actions={[
                {
                  label:
                    busyRecordId === record.epcrId
                      ? isArchived
                        ? 'Restoring…'
                        : 'Archiving…'
                      : isArchived
                      ? 'Restore draft'
                      : 'Archive draft',
                  onPress: () => void changeArchiveState(record),
                  tone: isArchived ? 'blue' : 'muted',
                  disabled: busyRecordId !== null,
                },
              ]}
              key={record.epcrId}
              metadata={[
                { label: 'DOB', value: record.dateOfBirth },
                { label: 'Treatment Date', value: record.treatmentDate },
                { label: 'Current Section', value: record.currentSection },
                { label: 'Last Updated', value: record.lastUpdated },
              ]}
              number={record.epcrNumber}
              patientName={record.patientName}
              status={record.status}
            />
          ))}
        </>
      )}
    </EPCRListPage>
  );
}

function DraftTab({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[draftTabStyle, selected ? selectedDraftTabStyle : undefined]}
    >
      <Text
        style={[
          draftTabTextStyle,
          selected ? selectedDraftTabTextStyle : undefined,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const draftTabsStyle = {
  flexDirection: 'row' as const,
  gap: 8,
  marginBottom: 12,
};

const draftTabStyle = {
  minHeight: 38,
  justifyContent: 'center' as const,
  paddingHorizontal: 13,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  borderRadius: 11,
  backgroundColor: '#ffffff',
};

const selectedDraftTabStyle = {
  borderColor: '#073fd6',
  backgroundColor: '#073fd6',
};

const draftTabTextStyle = {
  color: '#64748b',
  fontSize: 11,
  lineHeight: 15,
  fontWeight: '700' as const,
};

const selectedDraftTabTextStyle = { color: '#ffffff' };

const loadingStyle = {
  minHeight: 120,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  gap: 10,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  borderRadius: 16,
  backgroundColor: '#ffffff',
};

const loadingTextStyle = {
  color: '#64748b',
  fontSize: 12,
  lineHeight: 17,
};

const emptyStateStyle = {
  minHeight: 118,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  padding: 20,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  borderRadius: 16,
  backgroundColor: '#ffffff',
};

const emptyTitleStyle = {
  color: '#0f172a',
  fontSize: 14,
  lineHeight: 19,
  fontWeight: '700' as const,
  textAlign: 'center' as const,
};

const emptyTextStyle = {
  marginTop: 5,
  color: '#64748b',
  fontSize: 11,
  lineHeight: 16,
  textAlign: 'center' as const,
};

const listHeadingStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  marginBottom: 10,
};

const listHeadingTitleStyle = {
  color: '#0f172a',
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '800' as const,
};

const listCountStyle = {
  color: '#64748b',
  fontSize: 10,
  lineHeight: 14,
  fontWeight: '700' as const,
};

export default PatientDraftsScreen;
