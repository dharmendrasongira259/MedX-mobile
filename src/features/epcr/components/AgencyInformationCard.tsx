import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { EpcrAgency } from '../types/epcrTypes';

type AgencyInformationCardProps = {
  agencies: EpcrAgency[];
  canChooseAgency: boolean;
  agencyAddress: string;
  canEditAgencyAddress: boolean;
  error: string | null;
  isLoading: boolean;
  onRetry: () => void;
  onSelectAgency: (agencyId: string) => void;
  onAgencyAddressChange: (address: string) => void;
  selectedAgency: EpcrAgency | null;
};

const cardStyle = {
  borderRadius: 22,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  backgroundColor: '#ffffff',
  padding: 18,
  shadowColor: '#172b4d',
  shadowOpacity: 0.05,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 1,
} as const;

const fieldStyle = {
  minHeight: 48,
  justifyContent: 'center' as const,
  paddingHorizontal: 14,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  backgroundColor: '#f8fafc',
};

const compactTextProps = { maxFontSizeMultiplier: 1.15 } as const;

function AgencyInformationCard({
  agencies,
  canChooseAgency,
  agencyAddress,
  canEditAgencyAddress,
  error,
  isLoading,
  onRetry,
  onSelectAgency,
  onAgencyAddressChange,
  selectedAgency,
}: AgencyInformationCardProps) {
  const [isAgencyListOpen, setIsAgencyListOpen] = useState(false);
  const [hasLogoLoadError, setHasLogoLoadError] = useState(false);

  useEffect(() => {
    setHasLogoLoadError(false);
  }, [selectedAgency?.logoUri]);

  return (
    <View className="w-full" style={cardStyle}>
      <View className="mb-5 flex-row items-center">
        <View
          className="mr-3 items-center justify-center rounded-2xl"
          style={{ width: 42, height: 42, backgroundColor: '#eaf1ff' }}
        >
          <Text
            {...compactTextProps}
            style={{
              color: '#073fd6',
              fontSize: 20,
              lineHeight: 24,
              fontWeight: '700',
            }}
          >
            +
          </Text>
        </View>
        <View className="flex-1">
          <Text
            {...compactTextProps}
            style={{
              color: '#0f172a',
              fontSize: 18,
              lineHeight: 23,
              fontWeight: '700',
            }}
          >
            Agency Information
          </Text>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-row items-center" style={{ minHeight: 84 }}>
          <ActivityIndicator color="#073fd6" />
          <Text
            {...compactTextProps}
            style={{
              color: '#64748b',
              fontSize: 14,
              lineHeight: 20,
              marginLeft: 10,
            }}
          >
            Loading agency information…
          </Text>
        </View>
      ) : error ? (
        <View style={{ paddingVertical: 6 }}>
          <Text
            {...compactTextProps}
            style={{ color: '#b42318', fontSize: 13, lineHeight: 19 }}
          >
            {error}
          </Text>
          <Pressable
            accessibilityRole="button"
            className="self-start"
            onPress={onRetry}
            style={{ marginTop: 12, paddingVertical: 8, paddingRight: 12 }}
          >
            <Text
              {...compactTextProps}
              style={{
                color: '#073fd6',
                fontSize: 14,
                lineHeight: 18,
                fontWeight: '700',
              }}
            >
              Try again
            </Text>
          </Pressable>
        </View>
      ) : agencies.length === 0 ? (
        <Text
          {...compactTextProps}
          style={{ color: '#64748b', fontSize: 14, lineHeight: 20 }}
        >
          No ambulance agency is available for this account.
        </Text>
      ) : (
        <>
          <View className="mb-4">
            <Text
              {...compactTextProps}
              style={{
                color: '#334155',
                fontSize: 14,
                lineHeight: 19,
                fontWeight: '600',
                marginBottom: 7,
              }}
            >
              Ambulance agency
            </Text>
            {canChooseAgency ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: isAgencyListOpen }}
                className="flex-row items-center justify-between"
                onPress={() => setIsAgencyListOpen(value => !value)}
                style={fieldStyle}
              >
                <Text
                  {...compactTextProps}
                  numberOfLines={1}
                  style={{
                    color: selectedAgency ? '#334155' : '#64748b',
                    fontSize: 14,
                    lineHeight: 20,
                    flex: 1,
                  }}
                >
                  {selectedAgency?.name ?? 'Choose an agency'}
                </Text>
                <Text
                  style={{ marginLeft: 12, color: '#64748b', fontSize: 14 }}
                >
                  {isAgencyListOpen ? '▴' : '▾'}
                </Text>
              </Pressable>
            ) : (
              <View style={fieldStyle}>
                <Text
                  {...compactTextProps}
                  numberOfLines={2}
                  style={{ color: '#334155', fontSize: 14, lineHeight: 20 }}
                >
                  {selectedAgency?.name ?? 'No assigned ambulance agency'}
                </Text>
              </View>
            )}
            {canChooseAgency && isAgencyListOpen ? (
              <View
                className="mt-2 overflow-hidden"
                style={{
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#dbe3ee',
                }}
              >
                {agencies.map((agency, index) => (
                  <Pressable
                    accessibilityRole="button"
                    key={agency.id}
                    onPress={() => {
                      onSelectAgency(agency.id);
                      setIsAgencyListOpen(false);
                    }}
                    style={{
                      minHeight: 44,
                      justifyContent: 'center',
                      paddingHorizontal: 14,
                      backgroundColor:
                        agency.id === selectedAgency?.id
                          ? '#eff6ff'
                          : '#ffffff',
                      borderBottomWidth: index === agencies.length - 1 ? 0 : 1,
                      borderBottomColor: '#edf1f6',
                    }}
                  >
                    <Text
                      {...compactTextProps}
                      numberOfLines={2}
                      style={{
                        color:
                          agency.id === selectedAgency?.id
                            ? '#073fd6'
                            : '#334155',
                        fontSize: 14,
                        lineHeight: 19,
                        fontWeight:
                          agency.id === selectedAgency?.id ? '700' : '500',
                      }}
                    >
                      {agency.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>

          {selectedAgency ? (
            <>
              <View
                className="mb-4 flex-row items-center rounded-2xl"
                style={{ padding: 12, backgroundColor: '#f8fafc' }}
              >
                <View
                  className="mr-3 items-center justify-center overflow-hidden rounded-xl"
                  style={{
                    width: 52,
                    height: 52,
                    borderWidth: 1,
                    borderColor: '#dbe3ee',
                    backgroundColor: '#ffffff',
                  }}
                >
                  {selectedAgency.logoUri && !hasLogoLoadError ? (
                    <Image
                      accessibilityLabel={`${selectedAgency.name} logo`}
                      onError={() => setHasLogoLoadError(true)}
                      resizeMode="contain"
                      source={{ uri: selectedAgency.logoUri }}
                      style={{ width: 46, height: 46 }}
                    />
                  ) : (
                    <Text
                      {...compactTextProps}
                      style={{
                        color: '#64748b',
                        fontSize: 9,
                        lineHeight: 12,
                        textAlign: 'center',
                      }}
                    >
                      No logo
                    </Text>
                  )}
                </View>
                <View className="flex-1">
                  <Text
                    {...compactTextProps}
                    style={{
                      color: '#334155',
                      fontSize: 14,
                      lineHeight: 19,
                      fontWeight: '600',
                    }}
                  >
                    Agency logo
                  </Text>
                  <Text
                    {...compactTextProps}
                    style={{
                      color: '#64748b',
                      fontSize: 12,
                      lineHeight: 17,
                      marginTop: 2,
                    }}
                  >
                    {hasLogoLoadError || !selectedAgency.logoUri
                      ? 'No agency logo available'
                      : selectedAgency.name}
                  </Text>
                </View>
              </View>

              <View>
                <Text
                  {...compactTextProps}
                  style={{
                    color: '#334155',
                    fontSize: 14,
                    lineHeight: 19,
                    fontWeight: '600',
                    marginBottom: 7,
                  }}
                >
                  Agency address
                </Text>
                {canEditAgencyAddress ? (
                  <TextInput
                    accessibilityLabel="Agency address"
                    maxLength={1000}
                    multiline
                    onChangeText={onAgencyAddressChange}
                    placeholder="Enter agency address"
                    placeholderTextColor="#94a3b8"
                    textAlignVertical="top"
                    value={agencyAddress}
                    style={[
                      fieldStyle,
                      {
                        minHeight: 82,
                        justifyContent: 'flex-start',
                        paddingTop: 11,
                        color: '#334155',
                        fontSize: 14,
                        lineHeight: 20,
                      },
                    ]}
                  />
                ) : (
                  <View
                    style={{
                      ...fieldStyle,
                      minHeight: 54,
                      paddingVertical: 10,
                    }}
                  >
                    <Text
                      {...compactTextProps}
                      style={{ color: '#334155', fontSize: 14, lineHeight: 20 }}
                    >
                      {agencyAddress ||
                        'No registered agency address available.'}
                    </Text>
                  </View>
                )}
                {canEditAgencyAddress ? (
                  <Text
                    {...compactTextProps}
                    style={{
                      color: '#64748b',
                      fontSize: 11,
                      lineHeight: 15,
                      marginTop: 6,
                    }}
                  >
                    Confirm or enter the address for this ePCR.
                  </Text>
                ) : null}
              </View>
            </>
          ) : canChooseAgency ? (
            <Text
              {...compactTextProps}
              style={{ color: '#64748b', fontSize: 12, lineHeight: 17 }}
            >
              Select an authorized agency to view its logo and address.
            </Text>
          ) : null}
        </>
      )}
    </View>
  );
}

export default AgencyInformationCard;
