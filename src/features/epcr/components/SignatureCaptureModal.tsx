import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Alert,
  PanResponder,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import ViewShot, { type ViewShotRef } from 'react-native-view-shot';

import type { SignatureDrawing, SignaturePoint } from '../types/epcrTypes';

type SignatureCaptureModalProps = {
  visible: boolean;
  title: string;
  initialDrawing: SignatureDrawing;
  initialSignatureName: string;
  initialAcknowledged: boolean;
  onCancel: () => void;
  onSave: (result: {
    drawing: SignatureDrawing;
    imageData: string;
    signatureName: string;
    acknowledged: boolean;
  }) => void;
};

const blue = '#073fd6';
const ink = '#0f172a';
const muted = '#64748b';

function countPoints(drawing: SignatureDrawing) {
  return drawing.reduce((count, stroke) => count + stroke.length, 0);
}

function SignatureCaptureModal({
  visible,
  title,
  initialDrawing,
  initialSignatureName,
  initialAcknowledged,
  onCancel,
  onSave,
}: SignatureCaptureModalProps) {
  const [drawing, setDrawing] = useState(initialDrawing);
  const [signatureName, setSignatureName] = useState(initialSignatureName);
  const [acknowledged, setAcknowledged] = useState(initialAcknowledged);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const viewShotRef = useRef<ViewShotRef | null>(null);
  const drawingRef = useRef(drawing);
  const sizeRef = useRef(canvasSize);
  const pointRef = useRef<(x: number, y: number) => void>(() => undefined);
  drawingRef.current = drawing;
  sizeRef.current = canvasSize;

  useEffect(() => {
    if (!visible) return;
    drawingRef.current = initialDrawing;
    setDrawing(initialDrawing);
    setSignatureName(initialSignatureName);
    setAcknowledged(initialAcknowledged);
  }, [initialAcknowledged, initialDrawing, initialSignatureName, visible]);

  pointRef.current = (x, y) => {
    const { width, height } = sizeRef.current;
    if (!width || !height) return;
    const point: SignaturePoint = {
      x: Math.max(0, Math.min(1, x / width)),
      y: Math.max(0, Math.min(1, y / height)),
    };
    const current = drawingRef.current;
    const lastStroke = current[current.length - 1] ?? [];
    const previous = lastStroke[lastStroke.length - 1];
    if (previous) {
      const dx = (point.x - previous.x) * width;
      const dy = (point.y - previous.y) * height;
      if (Math.hypot(dx, dy) < 1.25) return;
    }
    const next = [...current.slice(0, -1), [...lastStroke, point]];
    drawingRef.current = next;
    setDrawing(next);
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: event => {
        const { width, height } = sizeRef.current;
        if (!width || !height) return;
        const firstPoint: SignaturePoint = {
          x: Math.max(0, Math.min(1, event.nativeEvent.locationX / width)),
          y: Math.max(0, Math.min(1, event.nativeEvent.locationY / height)),
        };
        const next = [...drawingRef.current, [firstPoint]];
        drawingRef.current = next;
        setDrawing(next);
      },
      onPanResponderMove: event =>
        pointRef.current(
          event.nativeEvent.locationX,
          event.nativeEvent.locationY,
        ),
      onPanResponderTerminationRequest: () => false,
    }),
  ).current;

  function clearDrawing() {
    drawingRef.current = [];
    setDrawing([]);
  }

  const totalPoints = countPoints(drawing);
  const strokeWidth = 3.2;

  return (
    <Modal
      animationType="slide"
      onRequestClose={onCancel}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={modalBackdropStyle}>
        <View style={modalCardStyle}>
          <View style={modalHeaderStyle}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={headingStyle}>{title}</Text>
              <Text style={helperStyle}>Sign in the box below.</Text>
            </View>
            <Pressable
              accessibilityLabel="Close signature capture"
              accessibilityRole="button"
              hitSlop={8}
              onPress={onCancel}
              style={closeButtonStyle}
            >
              <Text style={{ color: muted, fontSize: 22 }}>×</Text>
            </Pressable>
          </View>
          <ViewShot
            options={{ format: 'png', result: 'data-uri' }}
            ref={viewShotRef}
            style={{ width: '100%', height: 190 }}
          >
            <View
              collapsable={false}
              onLayout={event => {
                const size = {
                  width: event.nativeEvent.layout.width,
                  height: event.nativeEvent.layout.height,
                };
                sizeRef.current = size;
                setCanvasSize(size);
              }}
              style={signatureCanvasStyle}
              {...responder.panHandlers}
            >
              {drawing.map((stroke, strokeIndex) => (
                <View
                  key={strokeIndex}
                  pointerEvents="none"
                  style={signatureLayerStyle}
                >
                  {stroke.slice(1).map((point, pointIndex) => {
                    const previous = stroke[pointIndex];
                    const startX = previous.x * canvasSize.width;
                    const startY = previous.y * canvasSize.height;
                    const endX = point.x * canvasSize.width;
                    const endY = point.y * canvasSize.height;
                    const deltaX = endX - startX;
                    const deltaY = endY - startY;
                    const length = Math.hypot(deltaX, deltaY);
                    const angle = Math.atan2(deltaY, deltaX);

                    return (
                      <View
                        key={`segment-${pointIndex}`}
                        style={{
                          position: 'absolute',
                          left: (startX + endX - length) / 2,
                          top: (startY + endY - strokeWidth) / 2,
                          width: length,
                          height: strokeWidth,
                          borderRadius: strokeWidth / 2,
                          backgroundColor: ink,
                          transform: [{ rotate: `${angle}rad` }],
                        }}
                      />
                    );
                  })}
                  {stroke.map((point, pointIndex) => (
                    <View
                      key={`point-${pointIndex}`}
                      style={{
                        position: 'absolute',
                        left: point.x * canvasSize.width - strokeWidth / 2,
                        top: point.y * canvasSize.height - strokeWidth / 2,
                        width: strokeWidth,
                        height: strokeWidth,
                        borderRadius: strokeWidth / 2,
                        backgroundColor: ink,
                      }}
                    />
                  ))}
                </View>
              ))}
            </View>
          </ViewShot>
          <Text style={fieldLabelStyle}>Signature name</Text>
          <TextInput
            accessibilityLabel={`${title} signature name`}
            autoCapitalize="words"
            onChangeText={setSignatureName}
            placeholder="Enter full legal name"
            placeholderTextColor="#94a3b8"
            value={signatureName}
            style={signatureNameInputStyle}
          />
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: acknowledged }}
            onPress={() => setAcknowledged(value => !value)}
            style={acknowledgmentRowStyle}
          >
            <View style={checkboxStyle(acknowledged)}>
              {acknowledged ? <Text style={checkboxMarkStyle}>✓</Text> : null}
            </View>
            <Text style={acknowledgmentTextStyle}>
              I acknowledge and confirm this signature.
            </Text>
          </Pressable>
          <View style={modalFooterStyle}>
            <Pressable
              accessibilityRole="button"
              onPress={clearDrawing}
              style={clearButtonStyle}
            >
              <Text style={{ color: blue, fontSize: 13, fontWeight: '600' }}>
                Clear
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={
                totalPoints < 3 || !signatureName.trim() || !acknowledged
              }
              onPress={async () => {
                if (!viewShotRef.current) return;
                try {
                  const imageData = await viewShotRef.current.capture();
                  onSave({
                    drawing,
                    imageData,
                    signatureName: signatureName.trim(),
                    acknowledged,
                  });
                } catch {
                  Alert.alert(
                    'Signature unavailable',
                    'The signature image could not be prepared. Please try again.',
                  );
                  return;
                }
              }}
              style={saveButtonStyle(
                totalPoints >= 3 &&
                  Boolean(signatureName.trim()) &&
                  acknowledged,
              )}
            >
              <Text style={saveButtonTextStyle}>Save signature</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const modalBackdropStyle = {
  flex: 1,
  justifyContent: 'center' as const,
  padding: 18,
  backgroundColor: 'rgba(15,23,42,0.52)',
};

const modalCardStyle = {
  padding: 16,
  borderRadius: 20,
  backgroundColor: '#ffffff',
};

const modalHeaderStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  marginBottom: 13,
};

const headingStyle = {
  color: ink,
  fontSize: 15,
  lineHeight: 20,
  fontWeight: '700' as const,
};

const helperStyle = {
  marginTop: 3,
  color: muted,
  fontSize: 11,
  lineHeight: 16,
};

const closeButtonStyle = {
  width: 34,
  height: 34,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

const signatureCanvasStyle = {
  height: 190,
  overflow: 'hidden' as const,
  borderWidth: 1,
  borderColor: '#94a3b8',
  borderRadius: 12,
  backgroundColor: '#ffffff',
};

const fieldLabelStyle = {
  marginTop: 12,
  marginBottom: 5,
  color: '#334155',
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '600' as const,
};

const signatureNameInputStyle = {
  minHeight: 44,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  borderRadius: 10,
  color: ink,
  fontSize: 14,
  backgroundColor: '#ffffff',
};

const acknowledgmentRowStyle = {
  minHeight: 40,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  marginTop: 6,
};

const checkboxStyle = (checked: boolean) => ({
  width: 19,
  height: 19,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  marginRight: 9,
  borderWidth: 1,
  borderColor: checked ? blue : '#94a3b8',
  borderRadius: 5,
  backgroundColor: checked ? blue : '#ffffff',
});

const checkboxMarkStyle = {
  color: '#ffffff',
  fontSize: 13,
  lineHeight: 16,
  fontWeight: '700' as const,
};

const acknowledgmentTextStyle = {
  flex: 1,
  color: '#475569',
  fontSize: 12,
  lineHeight: 17,
};

const signatureLayerStyle = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

const modalFooterStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  gap: 10,
  marginTop: 14,
};

const clearButtonStyle = {
  minHeight: 44,
  justifyContent: 'center' as const,
  paddingHorizontal: 8,
};

const saveButtonStyle = (enabled: boolean) => ({
  minHeight: 44,
  flex: 1,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 12,
  borderRadius: 12,
  backgroundColor: enabled ? blue : '#94a3b8',
});

const saveButtonTextStyle = {
  color: '#ffffff',
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '700' as const,
};

export default SignatureCaptureModal;
