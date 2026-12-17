import { useRef, useState } from 'react';
import {
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import type {
  BodyAssessmentDraft,
  BodyAssessmentEntry,
} from '../types/epcrTypes';

type BodyAssessmentFormProps = {
  draft: BodyAssessmentDraft;
  savedMessage: string | null;
  onChange: (draft: BodyAssessmentDraft) => void;
  onBack: () => void;
  onSave: () => void;
  onSaveAndNext: () => void;
};

const BODY_DIAGRAM = require('../../../assets/images/body-diagram.png');

const colors = {
  blue: '#073fd6',
  paleBlue: '#eff6ff',
  ink: '#0f172a',
  label: '#334155',
  muted: '#64748b',
  line: '#dbe3ee',
  red: '#dc2626',
  green: '#0f766e',
  paleGreen: '#ecfdf8',
} as const;

const bodyPartOptions = [
  'Head',
  'Neck',
  'Shoulder',
  'Arm',
  'Elbow',
  'Wrist',
  'Hand',
  'Back',
  'Hip',
  'Knee',
  'Ankle',
  'Foot',
  'Multiple',
  'Head - Front',
  'Neck - Front',
  'Right Shoulder - Front',
  'Left Shoulder - Front',
  'Right Upper Chest - Front',
  'Center Upper Chest - Front',
  'Left Upper Chest - Front',
  'Right Lower Chest - Front',
  'Center Lower Chest - Front',
  'Left Lower Chest - Front',
  'Right Upper Abdomen - Front',
  'Center Upper Abdomen - Front',
  'Left Upper Abdomen - Front',
  'Right Lower Abdomen - Front',
  'Center Lower Abdomen - Front',
  'Left Lower Abdomen - Front',
  'Pelvis - Front',
  'Right Upper Arm - Front',
  'Right Elbow - Front',
  'Right Forearm - Front',
  'Right Wrist - Front',
  'Right Hand - Front',
  'Left Upper Arm - Front',
  'Left Elbow - Front',
  'Left Forearm - Front',
  'Left Wrist - Front',
  'Left Hand - Front',
  'Right Thigh - Front',
  'Left Thigh - Front',
  'Right Knee - Front',
  'Left Knee - Front',
  'Right Lower Leg - Front',
  'Left Lower Leg - Front',
  'Right Ankle - Front',
  'Left Ankle - Front',
  'Right Foot - Front',
  'Left Foot - Front',
  'Left Foot - Back',
  'Right Foot - Back',
  'Head - Back',
  'Neck - Back',
  'Left Shoulder - Back',
  'Right Shoulder - Back',
  'Left Upper Back',
  'Right Upper Back',
  'Left Lower Back',
  'Right Lower Back',
  'Pelvis / Buttocks - Back',
  'Spinal Region',
  'Left Upper Arm - Back',
  'Left Elbow - Back',
  'Left Forearm - Back',
  'Left Wrist - Back',
  'Left Hand - Back',
  'Right Upper Arm - Back',
  'Right Elbow - Back',
  'Right Forearm - Back',
  'Right Wrist - Back',
  'Right Hand - Back',
  'Left Thigh - Back',
  'Right Thigh - Back',
  'Left Knee - Back',
  'Right Knee - Back',
  'Left Calf - Back',
  'Right Calf - Back',
  'Left Ankle - Back',
  'Right Ankle - Back',
  'Right Flank - Front',
  'Left Flank - Front',
  'Right Hip - Front',
  'Left Hip - Front',
  'Groin - Front',
  'Right Inner Thigh - Front',
  'Left Inner Thigh - Front',
  'Right Lower Leg Side - Front',
  'Left Lower Leg Side - Front',
  'Right Foot Edge - Front',
  'Left Foot Edge - Front',
  'Left Flank - Back',
  'Right Flank - Back',
  'Left Hip - Back',
  'Right Hip - Back',
  'Center Buttocks - Back',
  'Left Inner Thigh - Back',
  'Right Inner Thigh - Back',
  'Left Lower Leg Side - Back',
  'Right Lower Leg Side - Back',
  'Left Foot Edge - Back',
  'Right Foot Edge - Back',
];

const painScaleOptions = [
  '0 - No pain',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10 - Worst',
];

function FieldLabel({ children }: { children: string }) {
  return (
    <Text
      maxFontSizeMultiplier={1.1}
      style={{
        marginBottom: 6,
        color: colors.label,
        fontSize: 13,
        lineHeight: 18,
        fontWeight: '600',
      }}
    >
      {children}
    </Text>
  );
}

function InlineDropdown({
  id,
  label,
  value,
  options,
  expanded,
  onToggle,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  expanded: boolean;
  onToggle: (id: string) => void;
  onChange: (value: string) => void;
}) {
  return (
    <View>
      <FieldLabel>{label}</FieldLabel>
      <Pressable
        accessibilityLabel={`${label}, ${value || 'Select'}`}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => onToggle(id)}
        style={selectStyle}
      >
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            color: value ? colors.ink : '#94a3b8',
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {value || 'Select'}
        </Text>
        <Text style={{ color: colors.blue, fontSize: 16, lineHeight: 20 }}>
          {expanded ? '⌃' : '⌄'}
        </Text>
      </Pressable>
      {expanded ? (
        <ScrollView
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          style={dropdownMenuStyle}
        >
          {options.map(option => {
            const isSelected = value === option;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                key={option}
                onPress={() => {
                  onChange(option);
                  onToggle(id);
                }}
                style={[
                  dropdownOptionStyle,
                  isSelected ? selectedDropdownOptionStyle : undefined,
                ]}
              >
                <Text
                  style={{
                    flex: 1,
                    color: isSelected ? colors.blue : colors.label,
                    fontSize: 13,
                    lineHeight: 18,
                    fontWeight: isSelected ? '600' : '500',
                  }}
                >
                  {option}
                </Text>
                {isSelected ? (
                  <Text style={{ color: colors.blue, fontWeight: '700' }}>
                    ✓
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

type DiagramSide = 'screenLeft' | 'screenRight';
type DiagramPart =
  | 'Face'
  | 'Head'
  | 'Neck'
  | 'shoulder'
  | 'arm'
  | 'hand'
  | 'Chest'
  | 'Abdomen'
  | 'Pelvis'
  | 'thigh'
  | 'knee'
  | 'lower leg'
  | 'foot';

type DiagramRegion = {
  part: DiagramPart;
  points: readonly (readonly [number, number])[];
  side?: DiagramSide;
  frontOnly?: boolean;
};

// Coordinates are normalized around each figure's center. The diagram asset
// shows the front figure on the left and the back figure on the right.
const diagramRegions: readonly DiagramRegion[] = [
  {
    part: 'Face',
    frontOnly: true,
    points: [
      [-0.15, 0.048],
      [-0.11, 0.035],
      [0.11, 0.035],
      [0.15, 0.048],
      [0.14, 0.105],
      [0.1, 0.124],
      [-0.1, 0.124],
      [-0.14, 0.105],
    ],
  },
  {
    part: 'Head',
    points: [
      [-0.18, 0.145],
      [-0.24, 0.13],
      [-0.28, 0.108],
      [-0.26, 0.085],
      [-0.245, 0.045],
      [-0.2, 0.018],
      [-0.12, 0.006],
      [0.12, 0.006],
      [0.2, 0.018],
      [0.245, 0.045],
      [0.26, 0.085],
      [0.28, 0.108],
      [0.24, 0.13],
      [0.18, 0.145],
    ],
  },
  {
    part: 'Neck',
    points: [
      [-0.15, 0.137],
      [0.15, 0.137],
      [0.17, 0.19],
      [0.24, 0.218],
      [0.18, 0.235],
      [-0.18, 0.235],
      [-0.24, 0.218],
      [-0.17, 0.19],
    ],
  },
  {
    part: 'hand',
    side: 'screenLeft',
    points: [
      [-0.98, 0.525],
      [-0.91, 0.5],
      [-0.82, 0.492],
      [-0.65, 0.5],
      [-0.59, 0.518],
      [-0.61, 0.536],
      [-0.65, 0.559],
      [-0.71, 0.572],
      [-0.77, 0.565],
      [-0.82, 0.576],
      [-0.88, 0.56],
      [-0.93, 0.548],
    ],
  },
  {
    part: 'hand',
    side: 'screenRight',
    points: [
      [-0.98, 0.525],
      [-0.91, 0.5],
      [-0.82, 0.492],
      [-0.65, 0.5],
      [-0.59, 0.518],
      [-0.61, 0.536],
      [-0.65, 0.559],
      [-0.71, 0.572],
      [-0.77, 0.565],
      [-0.82, 0.576],
      [-0.88, 0.56],
      [-0.93, 0.548],
    ],
  },
  {
    part: 'shoulder',
    side: 'screenLeft',
    points: [
      [-0.19, 0.18],
      [-0.34, 0.187],
      [-0.48, 0.21],
      [-0.56, 0.239],
      [-0.54, 0.28],
      [-0.46, 0.305],
      [-0.37, 0.31],
      [-0.28, 0.28],
      [-0.22, 0.248],
    ],
  },
  {
    part: 'shoulder',
    side: 'screenRight',
    points: [
      [-0.19, 0.18],
      [-0.34, 0.187],
      [-0.48, 0.21],
      [-0.56, 0.239],
      [-0.54, 0.28],
      [-0.46, 0.305],
      [-0.37, 0.31],
      [-0.28, 0.28],
      [-0.22, 0.248],
    ],
  },
  {
    part: 'arm',
    side: 'screenLeft',
    points: [
      [-0.55, 0.27],
      [-0.44, 0.28],
      [-0.38, 0.31],
      [-0.41, 0.37],
      [-0.48, 0.43],
      [-0.65, 0.48],
      [-0.77, 0.49],
      [-0.72, 0.44],
      [-0.65, 0.37],
    ],
  },
  {
    part: 'arm',
    side: 'screenRight',
    points: [
      [-0.55, 0.27],
      [-0.44, 0.28],
      [-0.38, 0.31],
      [-0.41, 0.37],
      [-0.48, 0.43],
      [-0.65, 0.48],
      [-0.77, 0.49],
      [-0.72, 0.44],
      [-0.65, 0.37],
    ],
  },
  {
    part: 'Chest',
    points: [
      [-0.2, 0.17],
      [0.2, 0.17],
      [0.34, 0.19],
      [0.43, 0.225],
      [0.42, 0.29],
      [0.36, 0.34],
      [0.3, 0.375],
      [-0.3, 0.375],
      [-0.36, 0.34],
      [-0.42, 0.29],
      [-0.43, 0.225],
      [-0.34, 0.19],
    ],
  },
  {
    part: 'Abdomen',
    points: [
      [-0.34, 0.36],
      [0.34, 0.36],
      [0.36, 0.405],
      [0.35, 0.49],
      [0.37, 0.535],
      [0.31, 0.565],
      [-0.31, 0.565],
      [-0.37, 0.535],
      [-0.35, 0.49],
      [-0.36, 0.405],
    ],
  },
  {
    part: 'Pelvis',
    points: [
      [-0.34, 0.53],
      [0.34, 0.53],
      [0.35, 0.57],
      [0.29, 0.635],
      [0.18, 0.66],
      [-0.18, 0.66],
      [-0.29, 0.635],
      [-0.35, 0.57],
    ],
  },
  {
    part: 'knee',
    side: 'screenLeft',
    points: [
      [-0.37, 0.705],
      [-0.04, 0.705],
      [-0.05, 0.785],
      [-0.11, 0.805],
      [-0.3, 0.8],
      [-0.36, 0.77],
    ],
  },
  {
    part: 'knee',
    side: 'screenRight',
    points: [
      [-0.37, 0.705],
      [-0.04, 0.705],
      [-0.05, 0.785],
      [-0.11, 0.805],
      [-0.3, 0.8],
      [-0.36, 0.77],
    ],
  },
  {
    part: 'thigh',
    side: 'screenLeft',
    points: [
      [-0.39, 0.59],
      [-0.035, 0.59],
      [-0.04, 0.705],
      [-0.37, 0.705],
      [-0.4, 0.66],
    ],
  },
  {
    part: 'thigh',
    side: 'screenRight',
    points: [
      [-0.39, 0.59],
      [-0.035, 0.59],
      [-0.04, 0.705],
      [-0.37, 0.705],
      [-0.4, 0.66],
    ],
  },
  {
    part: 'foot',
    side: 'screenLeft',
    points: [
      [-0.37, 0.89],
      [-0.03, 0.89],
      [-0.025, 0.94],
      [-0.1, 0.96],
      [-0.29, 0.953],
      [-0.37, 0.932],
    ],
  },
  {
    part: 'foot',
    side: 'screenRight',
    points: [
      [-0.37, 0.89],
      [-0.03, 0.89],
      [-0.025, 0.94],
      [-0.1, 0.96],
      [-0.29, 0.953],
      [-0.37, 0.932],
    ],
  },
  {
    part: 'lower leg',
    side: 'screenLeft',
    points: [
      [-0.34, 0.78],
      [-0.08, 0.78],
      [-0.1, 0.85],
      [-0.13, 0.9],
      [-0.34, 0.9],
      [-0.32, 0.85],
    ],
  },
  {
    part: 'lower leg',
    side: 'screenRight',
    points: [
      [-0.34, 0.78],
      [-0.08, 0.78],
      [-0.1, 0.85],
      [-0.13, 0.9],
      [-0.34, 0.9],
      [-0.32, 0.85],
    ],
  },
];

function pointInPolygon(x: number, y: number, points: DiagramRegion['points']) {
  let isInside = false;
  for (
    let current = 0, previous = points.length - 1;
    current < points.length;
    previous = current++
  ) {
    const [currentX, currentY] = points[current];
    const [previousX, previousY] = points[previous];
    const crossesRay =
      currentY > y !== previousY > y &&
      x <
        ((previousX - currentX) * (y - currentY)) / (previousY - currentY) +
          currentX;
    if (crossesRay) isInside = !isInside;
  }
  return isInside;
}

function resolveBodyPart(
  part: DiagramPart,
  view: 'front' | 'back',
  side?: DiagramSide,
  localX = 0,
  y = 0,
) {
  if (part === 'Face' || part === 'Head') {
    return `Head - ${view === 'front' ? 'Front' : 'Back'}`;
  }
  if (part === 'Neck') return `Neck - ${view === 'front' ? 'Front' : 'Back'}`;

  const patientSide = side
    ? view === 'front'
      ? side === 'screenLeft'
        ? 'Right'
        : 'Left'
      : side === 'screenLeft'
      ? 'Left'
      : 'Right'
    : view === 'front'
    ? localX < 0
      ? 'Right'
      : 'Left'
    : localX < 0
    ? 'Left'
    : 'Right';
  const horizontalPart = Math.abs(localX) < 0.11 ? 'Center' : patientSide;
  const viewLabel = view === 'front' ? 'Front' : 'Back';

  if (part === 'shoulder') return `${patientSide} Shoulder - ${viewLabel}`;
  if (part === 'arm') {
    const armPart =
      y < 0.35
        ? 'Upper Arm'
        : y < 0.39
        ? 'Elbow'
        : y < 0.47
        ? 'Forearm'
        : 'Wrist';
    return `${patientSide} ${armPart} - ${viewLabel}`;
  }
  if (part === 'hand') return `${patientSide} Hand - ${viewLabel}`;
  if (part === 'Chest') {
    if (view === 'back') {
      return horizontalPart === 'Center'
        ? 'Spinal Region'
        : `${patientSide} Upper Back`;
    }
    const chestLevel = y < 0.27 ? 'Upper' : 'Lower';
    return `${horizontalPart} ${chestLevel} Chest - Front`;
  }
  if (part === 'Abdomen') {
    if (view === 'back') {
      return horizontalPart === 'Center'
        ? 'Spinal Region'
        : `${patientSide} Lower Back`;
    }
    const abdomenLevel = y < 0.46 ? 'Upper' : 'Lower';
    return `${horizontalPart} ${abdomenLevel} Abdomen - Front`;
  }
  if (part === 'Pelvis') {
    return view === 'front' ? 'Pelvis - Front' : 'Pelvis / Buttocks - Back';
  }
  if (part === 'thigh') return `${patientSide} Thigh - ${viewLabel}`;
  if (part === 'knee') return `${patientSide} Knee - ${viewLabel}`;
  if (part === 'lower leg') {
    if (y >= 0.85 && y < 0.9) return `${patientSide} Ankle - ${viewLabel}`;
    return view === 'front'
      ? `${patientSide} Lower Leg - Front`
      : `${patientSide} Calf - Back`;
  }
  if (part === 'foot') return `${patientSide} Foot - ${viewLabel}`;
  return null;
}

function detectBodyPart(x: number, y: number) {
  const view = x < 0.5 ? 'front' : 'back';
  const centerX = view === 'front' ? 0.303 : 0.704;
  const halfWidth = view === 'front' ? 0.205 : 0.2;
  const localX = (x - centerX) / halfWidth;

  for (const region of diagramRegions) {
    if (region.frontOnly && view !== 'front') continue;
    const testX = region.side === 'screenRight' ? -localX : localX;
    if (pointInPolygon(testX, y, region.points)) {
      return resolveBodyPart(region.part, view, region.side, localX, y);
    }
  }

  return null;
}

function createEmptyAssessment(): BodyAssessmentEntry {
  return {
    primaryBodyPart: '',
    painScale: '',
    notes: '',
  };
}

function BodyAssessmentForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: BodyAssessmentFormProps) {
  const [expandedSelect, setExpandedSelect] = useState<string | null>(null);
  const [diagramSize, setDiagramSize] = useState({ width: 0, height: 0 });
  const draftRef = useRef(draft);
  const onChangeRef = useRef(onChange);
  const diagramSizeRef = useRef(diagramSize);
  const previousTouchRef = useRef<{ x: number; y: number } | null>(null);
  const activeStrokeIdRef = useRef<string | null>(null);
  const strokeSequenceRef = useRef(0);
  draftRef.current = draft;
  onChangeRef.current = onChange;
  diagramSizeRef.current = diagramSize;

  function commitDraft(nextDraft: BodyAssessmentDraft) {
    draftRef.current = nextDraft;
    onChangeRef.current(nextDraft);
  }

  const addMarkAtRef = useRef<(x: number, y: number) => void>(() => undefined);
  addMarkAtRef.current = (x, y) => {
    const { width, height } = diagramSizeRef.current;
    if (!width || !height) return;

    if (x < 0 || y < 0 || x > width || y > height) {
      previousTouchRef.current = null;
      activeStrokeIdRef.current = null;
      return;
    }

    const normalizedX = x / width;
    const normalizedY = y / height;
    const bodyPart = detectBodyPart(normalizedX, normalizedY);
    if (!bodyPart) {
      previousTouchRef.current = null;
      activeStrokeIdRef.current = null;
      return;
    }

    const previous = previousTouchRef.current;
    if (previous && Math.hypot(x - previous.x, y - previous.y) < 6) return;
    previousTouchRef.current = { x, y };
    if (!activeStrokeIdRef.current) {
      strokeSequenceRef.current += 1;
      activeStrokeIdRef.current = `body-stroke-${Date.now()}-${
        strokeSequenceRef.current
      }`;
    }

    const currentDraft = draftRef.current;
    let assessments = currentDraft.assessments;
    if (!assessments.some(item => item.primaryBodyPart === bodyPart)) {
      const emptyAssessmentIndex = assessments.findIndex(
        item => !item.primaryBodyPart,
      );
      if (emptyAssessmentIndex >= 0) {
        assessments = [...assessments];
        assessments[emptyAssessmentIndex] = {
          ...assessments[emptyAssessmentIndex],
          primaryBodyPart: bodyPart,
        };
      } else {
        assessments = [
          ...assessments,
          { ...createEmptyAssessment(), primaryBodyPart: bodyPart },
        ];
      }
    }

    commitDraft({
      ...currentDraft,
      markings: [
        ...currentDraft.markings,
        {
          id: `${Date.now()}-${currentDraft.markings.length}`,
          strokeId: activeStrokeIdRef.current,
          x: normalizedX,
          y: normalizedY,
          bodyPart,
        },
      ],
      assessments,
    });
  };

  const responderRef = useRef<ReturnType<typeof PanResponder.create> | null>(
    null,
  );
  if (!responderRef.current) {
    responderRef.current = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: event => {
        previousTouchRef.current = null;
        strokeSequenceRef.current += 1;
        activeStrokeIdRef.current = `body-stroke-${Date.now()}-${
          strokeSequenceRef.current
        }`;
        addMarkAtRef.current(
          event.nativeEvent.locationX,
          event.nativeEvent.locationY,
        );
      },
      onPanResponderMove: event => {
        addMarkAtRef.current(
          event.nativeEvent.locationX,
          event.nativeEvent.locationY,
        );
      },
      onPanResponderRelease: () => {
        previousTouchRef.current = null;
        activeStrokeIdRef.current = null;
      },
      onPanResponderTerminate: () => {
        previousTouchRef.current = null;
        activeStrokeIdRef.current = null;
      },
      onPanResponderTerminationRequest: () => false,
    });
  }

  function toggleSelect(id: string) {
    setExpandedSelect(current => (current === id ? null : id));
  }

  function updateAssessment(
    index: number,
    field: keyof BodyAssessmentEntry,
    value: string,
  ) {
    const currentDraft = draftRef.current;
    const assessments = currentDraft.assessments.map(
      (assessment, assessmentIndex) =>
        assessmentIndex === index
          ? { ...assessment, [field]: value }
          : assessment,
    );
    commitDraft({ ...currentDraft, assessments });
  }

  function removeBodyPart(bodyPart: string) {
    previousTouchRef.current = null;
    activeStrokeIdRef.current = null;
    const currentDraft = draftRef.current;
    const assessments = currentDraft.assessments.filter(
      assessment => assessment.primaryBodyPart !== bodyPart,
    );
    if (assessments.length === 0) assessments.push(createEmptyAssessment());
    commitDraft({
      ...currentDraft,
      markings: currentDraft.markings.filter(
        marking => marking.bodyPart !== bodyPart,
      ),
      assessments,
    });
  }

  const touchedAreas = Array.from(
    new Set(draft.markings.map(marking => marking.bodyPart)),
  );
  const primaryBodyPartOptions = Array.from(
    new Set([...touchedAreas, ...bodyPartOptions]),
  );

  return (
    <View style={{ width: '100%' }}>
      <View style={cardStyle}>
        <View className="mb-3">
          <Text style={cardHeadingStyle}>Body Diagram - Tap / Draw</Text>
          <Text
            style={{
              marginTop: 3,
              color: colors.muted,
              fontSize: 12,
              lineHeight: 17,
            }}
          >
            Mark only within the front or back figure. Touches outside the body
            are ignored.
          </Text>
        </View>

        <View
          accessible
          accessibilityLabel="Interactive front and back body diagram. Tap or drag to mark affected areas."
          onLayout={event => {
            const { width, height } = event.nativeEvent.layout;
            setDiagramSize({ width, height });
          }}
          style={diagramFrameStyle}
          {...responderRef.current.panHandlers}
        >
          <Image
            accessible={false}
            resizeMode="contain"
            source={BODY_DIAGRAM}
            style={diagramImageStyle}
          />
          {draft.markings.map((marking, index) => {
            const previous = draft.markings[index - 1];
            if (previous?.strokeId && previous.strokeId === marking.strokeId) {
              const startX = previous.x * diagramSize.width;
              const startY = previous.y * diagramSize.height;
              const endX = marking.x * diagramSize.width;
              const endY = marking.y * diagramSize.height;
              const deltaX = endX - startX;
              const deltaY = endY - startY;
              const lineLength = Math.hypot(deltaX, deltaY);
              const lineWidth = 6;
              return (
                <View
                  key={`line-${previous.id}-${marking.id}`}
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: (startX + endX) / 2 - lineLength / 2,
                    top: (startY + endY) / 2 - lineWidth / 2,
                    width: lineLength,
                    height: lineWidth,
                    borderRadius: lineWidth / 2,
                    backgroundColor: colors.red,
                    transform: [{ rotate: `${Math.atan2(deltaY, deltaX)}rad` }],
                  }}
                />
              );
            }

            const next = draft.markings[index + 1];
            if (next?.strokeId && next.strokeId === marking.strokeId)
              return null;

            return (
              <View
                key={marking.id}
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: marking.x * diagramSize.width - 6,
                  top: marking.y * diagramSize.height - 2.5,
                  width: 12,
                  height: 5,
                  borderRadius: 3,
                  backgroundColor: colors.red,
                }}
              />
            );
          })}
        </View>

        <View className="mt-2 flex-row justify-around">
          <Text style={viewLabelStyle}>Front</Text>
          <Text style={viewLabelStyle}>Back</Text>
        </View>

        <View style={detectedBodyPartStyle}>
          <Text style={detectedLabelStyle}>Detected Body Part</Text>
          <Text style={detectedValueStyle}>
            {draft.markings[draft.markings.length - 1]?.bodyPart ??
              'Tap or draw on the body'}
          </Text>
        </View>

        <View style={{ alignItems: 'flex-end', marginTop: 4 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear markings"
            disabled={draft.markings.length === 0}
            onPress={() => {
              previousTouchRef.current = null;
              activeStrokeIdRef.current = null;
              const currentDraft = draftRef.current;
              const selectedAreas = new Set(
                currentDraft.markings.map(marking => marking.bodyPart),
              );
              const assessments = currentDraft.assessments.filter(
                assessment => !selectedAreas.has(assessment.primaryBodyPart),
              );
              if (assessments.length === 0) {
                assessments.push(createEmptyAssessment());
              }
              commitDraft({
                ...currentDraft,
                markings: [],
                assessments,
              });
            }}
            style={clearMarkingsButtonStyle}
          >
            <Text
              style={{
                color: draft.markings.length ? colors.blue : '#94a3b8',
                fontSize: 12,
                fontWeight: '600',
              }}
            >
              Clear markings
            </Text>
          </Pressable>
        </View>

        <View style={{ marginTop: 8 }}>
          <Text style={touchedAreasLabelStyle}>Body parts touched</Text>
          {touchedAreas.length ? (
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 7,
                marginTop: 8,
              }}
            >
              {touchedAreas.map(area => (
                <View key={area} style={areaChipStyle}>
                  <Text
                    numberOfLines={1}
                    style={{
                      color: colors.label,
                      fontSize: 12,
                      lineHeight: 16,
                    }}
                  >
                    {area}
                  </Text>
                  <Pressable
                    accessibilityLabel={`Remove ${area}`}
                    accessibilityRole="button"
                    hitSlop={4}
                    onPress={() => removeBodyPart(area)}
                    style={removeAreaButtonStyle}
                  >
                    <Text
                      style={{
                        color: colors.muted,
                        fontSize: 15,
                        lineHeight: 17,
                      }}
                    >
                      ×
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }}>
              No body parts selected.
            </Text>
          )}
        </View>
      </View>

      {draft.assessments.map((assessment, index) => (
        <View key={index} style={cardStyle}>
          <Text style={cardHeadingStyle}>Assessment {index + 1}</Text>
          <View style={{ marginTop: 13 }}>
            <InlineDropdown
              expanded={expandedSelect === `body-part-${index}`}
              id={`body-part-${index}`}
              label="Primary Body Part"
              onChange={value =>
                updateAssessment(index, 'primaryBodyPart', value)
              }
              onToggle={toggleSelect}
              options={primaryBodyPartOptions}
              value={assessment.primaryBodyPart}
            />
          </View>
          <View style={{ marginTop: 14 }}>
            <InlineDropdown
              expanded={expandedSelect === `pain-scale-${index}`}
              id={`pain-scale-${index}`}
              label="Pain Scale"
              onChange={value => updateAssessment(index, 'painScale', value)}
              onToggle={toggleSelect}
              options={painScaleOptions}
              value={assessment.painScale}
            />
          </View>
          <View style={{ marginTop: 14 }}>
            <FieldLabel>Body Marking Notes</FieldLabel>
            <TextInput
              accessibilityLabel={`Assessment ${index + 1} body marking notes`}
              autoCapitalize="sentences"
              multiline
              onChangeText={value => updateAssessment(index, 'notes', value)}
              placeholder="Add notes about the marked area"
              placeholderTextColor="#94a3b8"
              textAlignVertical="top"
              value={assessment.notes}
              style={notesInputStyle}
            />
          </View>
        </View>
      ))}

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setExpandedSelect(null);
          commitDraft({
            ...draftRef.current,
            assessments: [
              ...draftRef.current.assessments,
              createEmptyAssessment(),
            ],
          });
        }}
        style={addAssessmentStyle}
      >
        <Text style={{ color: colors.blue, fontSize: 13, fontWeight: '700' }}>
          + Add Assessment
        </Text>
      </Pressable>

      {savedMessage ? (
        <View accessibilityRole="alert" style={savedNoticeStyle}>
          <Text style={{ color: colors.green, fontSize: 12, lineHeight: 17 }}>
            {savedMessage}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
        <ActionButton label="Back" onPress={onBack} variant="secondary" />
        <ActionButton label="Save" onPress={onSave} variant="secondary" />
        <ActionButton label="Save & Next ›" onPress={onSaveAndNext} />
      </View>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
}) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 48,
        flex: isPrimary ? 1.4 : 0.8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
        borderWidth: isPrimary ? 0 : 1,
        borderColor: isPrimary ? colors.blue : '#cbd5e1',
        borderRadius: 13,
        backgroundColor: isPrimary ? colors.blue : '#ffffff',
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          color: isPrimary ? '#ffffff' : colors.label,
          fontSize: 12,
          lineHeight: 16,
          fontWeight: '700',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const cardStyle = {
  marginBottom: 12,
  padding: 16,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 20,
  backgroundColor: '#ffffff',
} as const;

const cardHeadingStyle = {
  color: colors.ink,
  fontSize: 15,
  lineHeight: 20,
  fontWeight: '700' as const,
};

const diagramFrameStyle = {
  width: '100%' as const,
  maxWidth: 440,
  aspectRatio: 1,
  alignSelf: 'center' as const,
  overflow: 'hidden' as const,
  borderWidth: 1,
  borderColor: '#e7edf4',
  borderRadius: 14,
  backgroundColor: '#ffffff',
};

const diagramImageStyle = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  width: '100%' as const,
  height: '100%' as const,
};

const viewLabelStyle = {
  color: colors.muted,
  fontSize: 11,
  lineHeight: 16,
  fontWeight: '600' as const,
};

const detectedBodyPartStyle = {
  marginTop: 12,
  paddingHorizontal: 13,
  paddingVertical: 11,
  borderRadius: 12,
  backgroundColor: colors.paleBlue,
};

const detectedLabelStyle = {
  color: colors.muted,
  fontSize: 10,
  lineHeight: 14,
  fontWeight: '700' as const,
  textTransform: 'uppercase' as const,
  letterSpacing: 0.6,
};

const detectedValueStyle = {
  marginTop: 2,
  color: colors.ink,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '700' as const,
};

const touchedAreasLabelStyle = {
  color: colors.label,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '600' as const,
};

const clearMarkingsButtonStyle = {
  minHeight: 30,
  justifyContent: 'center' as const,
  paddingHorizontal: 6,
};

const areaChipStyle = {
  minHeight: 32,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 4,
  paddingLeft: 9,
  paddingRight: 4,
  borderWidth: 1,
  borderColor: '#cfd8e3',
  borderRadius: 6,
  backgroundColor: '#f8fafc',
} as const;

const removeAreaButtonStyle = {
  width: 24,
  height: 24,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderRadius: 4,
};

const selectStyle = {
  minHeight: 46,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
};

const dropdownMenuStyle = {
  maxHeight: 200,
  marginTop: 5,
  padding: 4,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
  shadowColor: '#0f172a',
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
};

const dropdownOptionStyle = {
  minHeight: 40,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  paddingHorizontal: 10,
  borderRadius: 8,
};

const selectedDropdownOptionStyle = {
  backgroundColor: colors.paleBlue,
};

const notesInputStyle = {
  minHeight: 92,
  paddingHorizontal: 13,
  paddingVertical: 11,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
  color: colors.ink,
  fontSize: 14,
  lineHeight: 20,
};

const addAssessmentStyle = {
  minHeight: 48,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  marginBottom: 12,
  borderWidth: 1,
  borderColor: '#bfd1ff',
  borderRadius: 13,
  backgroundColor: colors.paleBlue,
};

const savedNoticeStyle = {
  marginBottom: 12,
  paddingHorizontal: 13,
  paddingVertical: 10,
  borderRadius: 12,
  backgroundColor: colors.paleGreen,
};

export default BodyAssessmentForm;
