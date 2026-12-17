import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { PanResponder, View } from 'react-native';
import ViewShot, { type ViewShotRef } from 'react-native-view-shot';

import type { SignatureDrawing, SignaturePoint } from '../types/epcrTypes';

type SignatureDrawingPadProps = {
  drawing: SignatureDrawing;
  onChange: (drawing: SignatureDrawing) => void;
  height?: number;
  accessibilityLabel?: string;
};

export type SignatureDrawingPadHandle = {
  capturePng: () => Promise<string>;
};

const strokeColor = '#111827';
const strokeWidth = 2.5;

const SignatureDrawingPad = forwardRef<
  SignatureDrawingPadHandle,
  SignatureDrawingPadProps
>(function SignatureDrawingPad(
  {
    drawing,
    onChange,
    height = 160,
    accessibilityLabel = 'Physical signature drawing area',
  },
  ref,
) {
  const [renderedDrawing, setRenderedDrawing] = useState(drawing);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const viewShotRef = useRef<ViewShotRef | null>(null);
  const drawingRef = useRef(drawing);
  const sizeRef = useRef(canvasSize);
  const onChangeRef = useRef(onChange);

  drawingRef.current = renderedDrawing;
  sizeRef.current = canvasSize;
  onChangeRef.current = onChange;

  useEffect(() => {
    drawingRef.current = drawing;
    setRenderedDrawing(drawing);
  }, [drawing]);

  useImperativeHandle(ref, () => ({
    capturePng: async () => {
      const pointCount = drawingRef.current.reduce(
        (count, stroke) => count + stroke.length,
        0,
      );
      if (pointCount < 3 || !viewShotRef.current) return '';
      return viewShotRef.current.capture();
    },
  }));

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: event => {
        const { width, height: canvasHeight } = sizeRef.current;
        if (!width || !canvasHeight) return;
        const point: SignaturePoint = {
          x: Math.max(0, Math.min(1, event.nativeEvent.locationX / width)),
          y: Math.max(
            0,
            Math.min(1, event.nativeEvent.locationY / canvasHeight),
          ),
        };
        const nextDrawing = [...drawingRef.current, [point]];
        drawingRef.current = nextDrawing;
        setRenderedDrawing(nextDrawing);
      },
      onPanResponderMove: event => {
        const { width, height: canvasHeight } = sizeRef.current;
        if (!width || !canvasHeight) return;
        const point: SignaturePoint = {
          x: Math.max(0, Math.min(1, event.nativeEvent.locationX / width)),
          y: Math.max(
            0,
            Math.min(1, event.nativeEvent.locationY / canvasHeight),
          ),
        };
        const currentDrawing = drawingRef.current;
        const activeStroke = currentDrawing[currentDrawing.length - 1] ?? [];
        const previousPoint = activeStroke[activeStroke.length - 1];
        if (previousPoint) {
          const deltaX = (point.x - previousPoint.x) * width;
          const deltaY = (point.y - previousPoint.y) * canvasHeight;
          if (Math.hypot(deltaX, deltaY) < 1.1) return;
        }
        const nextDrawing = [
          ...currentDrawing.slice(0, -1),
          [...activeStroke, point],
        ];
        drawingRef.current = nextDrawing;
        setRenderedDrawing(nextDrawing);
      },
      onPanResponderRelease: () => onChangeRef.current(drawingRef.current),
      onPanResponderTerminate: () => onChangeRef.current(drawingRef.current),
      onPanResponderTerminationRequest: () => false,
    }),
  ).current;

  return (
    <ViewShot
      options={{ format: 'png', result: 'data-uri' }}
      ref={viewShotRef}
      style={{ width: '100%', height }}
    >
      <View
        accessibilityLabel={accessibilityLabel}
        accessible
        collapsable={false}
        onLayout={event => {
          const size = {
            width: event.nativeEvent.layout.width,
            height: event.nativeEvent.layout.height,
          };
          sizeRef.current = size;
          setCanvasSize(size);
        }}
        style={{
          width: '100%',
          height,
          overflow: 'hidden',
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: '#a9bfd0',
          borderRadius: 6,
          backgroundColor: '#ffffff',
        }}
        {...responder.panHandlers}
      >
        {renderedDrawing.map((stroke, strokeIndex) => (
          <View
            key={`stroke-${strokeIndex}`}
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            }}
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
                    backgroundColor: strokeColor,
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
                  backgroundColor: strokeColor,
                }}
              />
            ))}
          </View>
        ))}
      </View>
    </ViewShot>
  );
});

export default SignatureDrawingPad;
