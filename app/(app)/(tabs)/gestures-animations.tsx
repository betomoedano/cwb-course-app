import Button from "@/components/Button";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { appleBlue, appleGreen, appleRed } from "@/constants/Colors";
import { useState } from "react";
import { Pressable, StyleProp, View, ViewStyle } from "react-native";
import {
  Directions,
  Gesture,
  GestureDetector,
  ScrollView,
} from "react-native-gesture-handler";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  AnimatedStyle,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const Box = ({
  style,
  children,
}: {
  // Reanimated 4.5 types useAnimatedStyle as an AnimatedStyle handle, which is
  // no longer assignable to a plain ViewStyle.
  style?: StyleProp<AnimatedStyle<ViewStyle>>;
  children?: React.ReactNode;
}) => {
  return (
    <Animated.View
      style={[
        {
          width: 200,
          height: 200,
          backgroundColor: appleBlue,
          borderRadius: 16,
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
};

// Pan gesture
const PanGestureExample = () => {
  const offset = useSharedValue({ x: 0, y: 0 });
  const start = useSharedValue({ x: 0, y: 0 });

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      offset.set({
        x: e.translationX + start.get().x,
        y: e.translationY + start.get().y,
      });
    })
    .onEnd((e) => {
      start.set({
        x: offset.get().x,
        y: offset.get().y,
      });
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: offset.get().x,
      },
      {
        translateY: offset.get().y,
      },
    ],
  }));

  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Pan Gesture</ThemedText>
      <ThemedText>Drag the box around</ThemedText>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <GestureDetector gesture={panGesture}>
          <Box style={animatedStyle} />
        </GestureDetector>
      </View>
    </View>
  );
};

// Tap gesture
const TapGestureExample = () => {
  const scale = useSharedValue(1);

  const tapGesture = Gesture.Tap()
    .maxDuration(250)
    .onBegin((e) => {
      scale.set(withSpring(1.5));
    })
    .onFinalize((e) => {
      scale.set(withSpring(1));
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Tap Gesture</ThemedText>
      <ThemedText>Tap the box</ThemedText>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <GestureDetector gesture={tapGesture}>
          <Box style={animatedStyle} />
        </GestureDetector>
      </View>
    </View>
  );
};

// Long Press Gesture Example
const LongPressGestureExample = () => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
    opacity: opacity.get(),
  }));

  const longPressGesture = Gesture.LongPress()
    .onStart(() => {
      scale.set(withSpring(1.3));
      opacity.set(withTiming(0.5));
    })
    .onFinalize(() => {
      scale.set(withSpring(1));
      opacity.set(withTiming(1));
    });

  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Long Press Gesture</ThemedText>
      <ThemedText>Tap the box</ThemedText>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <GestureDetector gesture={longPressGesture}>
          <Box style={animatedStyles} />
        </GestureDetector>
      </View>
    </View>
  );
};

// Rotation Gesture Example
const RotationGestureExample = () => {
  const rotation = useSharedValue(0);

  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${rotation.get()}rad` }],
  }));

  const rotationGesture = Gesture.Rotation().onUpdate((e) => {
    rotation.set(e.rotation);
  });

  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Rotation Gesture</ThemedText>
      <ThemedText>Rotation the box</ThemedText>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <GestureDetector gesture={rotationGesture}>
          <Box style={animatedStyles} />
        </GestureDetector>
      </View>
    </View>
  );
};

// Pinch Gesture Example
const PinchGestureExample = () => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.set(savedScale.get() * e.scale);
    })
    .onEnd(() => {
      savedScale.set(scale.get());
    });

  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Pinch Gesture</ThemedText>
      <ThemedText>Pinch the box</ThemedText>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <GestureDetector gesture={pinchGesture}>
          <Box style={animatedStyles} />
        </GestureDetector>
      </View>
    </View>
  );
};

// Fling Gesture Example
const FlingGestureExample = () => {
  const position = useSharedValue(0);
  const flingGesture = Gesture.Simultaneous(
    Gesture.Fling()
      .direction(Directions.RIGHT)
      .onStart((e) => {
        position.set(withTiming(position.get() + 10, { duration: 100 }));
      }),
    Gesture.Fling()
      .direction(Directions.LEFT)
      .onStart((e) => {
        position.set(withTiming(position.get() - 10, { duration: 100 }));
      })
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.get() }],
  }));

  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Fling Gesture</ThemedText>
      <ThemedText>Quickly swipe left or right to fling the box.</ThemedText>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <GestureDetector gesture={flingGesture}>
          <Box style={animatedStyle} />
        </GestureDetector>
      </View>
    </View>
  );
};

// Composed Gestures Example
const ComposedGesturesExample = () => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const savedRotation = useSharedValue(0);
  const offset = useSharedValue({ x: 0, y: 0 });
  const start = useSharedValue({ x: 0, y: 0 });

  const animatedStyles = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.get() },
      { rotateZ: `${rotation.get()}rad` },
      {
        translateX: offset.get().x,
      },
      {
        translateY: offset.get().y,
      },
    ],
  }));
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      offset.set({
        x: e.translationX + start.get().x,
        y: e.translationY + start.get().y,
      });
    })
    .onEnd((e) => {
      start.set({
        x: offset.get().x,
        y: offset.get().y,
      });
    });

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.set(savedScale.get() * e.scale);
    })
    .onEnd(() => {
      savedScale.set(scale.get());
    });

  const rotationGesture = Gesture.Rotation()
    .onUpdate((e) => {
      rotation.set(savedRotation.get() + e.rotation);
    })
    .onEnd(() => {
      savedRotation.set(rotation.get());
    });

  const composed = Gesture.Simultaneous(
    pinchGesture,
    Gesture.Simultaneous(rotationGesture, panGesture)
  );

  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Composed Gesture</ThemedText>
      <ThemedText>Pinch and rotate the box simultaneously</ThemedText>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <GestureDetector gesture={composed}>
          <Box style={animatedStyles} />
        </GestureDetector>
      </View>
    </View>
  );
};

// Race Gestures Example
const RaceGesturesExample = () => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const savedRotation = useSharedValue(0);

  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }, { rotateZ: `${rotation.get()}rad` }],
  }));

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.set(savedScale.get() * e.scale);
    })
    .onEnd(() => {
      savedScale.set(scale.get());
    });

  const rotationGesture = Gesture.Rotation()
    .onUpdate((e) => {
      rotation.set(savedRotation.get() + e.rotation);
    })
    .onEnd(() => {
      savedRotation.set(rotation.get());
    });

  const composed = Gesture.Race(pinchGesture, rotationGesture);

  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Race Gesture</ThemedText>
      <ThemedText>Race between pinch and rotate</ThemedText>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <GestureDetector gesture={composed}>
          <Box style={animatedStyles} />
        </GestureDetector>
      </View>
    </View>
  );
};

const SwipeableComponent = () => {
  const RightAction = (
    prog: SharedValue<number>,
    drag: SharedValue<number>
  ) => {
    const styleAnimation = useAnimatedStyle(() => ({
      transform: [{ translateX: drag.get() + 50 }],
    }));

    return (
      <Pressable onPress={() => alert("You have pressed right action!")}>
        <Animated.View
          style={[
            styleAnimation,
            {
              alignItems: "center",
              justifyContent: "center",
              height: 50,
              width: 50,
              borderWidth: 1,
              backgroundColor: "white",
              borderLeftWidth: 0,
            },
          ]}
        >
          <IconSymbol name="trash" color={appleRed} />
        </Animated.View>
      </Pressable>
    );
  };
  const LeftAction = (prog: SharedValue<number>, drag: SharedValue<number>) => {
    const styleAnimation = useAnimatedStyle(() => ({
      transform: [{ translateX: drag.get() - 50 }],
    }));

    return (
      <Pressable onPress={() => alert("You have pressed left action!")}>
        <Animated.View
          style={[
            styleAnimation,
            {
              alignItems: "center",
              justifyContent: "center",
              height: 50,
              width: 50,
              borderWidth: 1,
              backgroundColor: "white",
              borderRightWidth: 0,
            },
          ]}
        >
          <IconSymbol name="checkmark" color={appleGreen} />
        </Animated.View>
      </Pressable>
    );
  };
  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="subtitle">Swipeable Component</ThemedText>
      <ScrollView contentContainerStyle={{ rowGap: 12, marginTop: 16 }}>
        {["😅 item 1", "🚀 item 2", "📢 new course!"].map((item) => (
          <ReanimatedSwipeable
            key={item}
            renderRightActions={RightAction}
            renderLeftActions={LeftAction}
            friction={2}
            rightThreshold={40}
            enableTrackpadTwoFingerGesture
          >
            <View
              style={{
                width: "100%",
                height: 50,
                borderWidth: 1,
                backgroundColor: "white",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ThemedText>{item}</ThemedText>
            </View>
          </ReanimatedSwipeable>
        ))}
      </ScrollView>
    </View>
  );
};
export default function GesturesAndAnimations() {
  const [selectedExample, setSelectedExample] = useState("pan");

  const examples = {
    pan: <PanGestureExample />,
    tap: <TapGestureExample />,
    longPress: <LongPressGestureExample />,
    rotation: <RotationGestureExample />,
    pinch: <PinchGestureExample />,
    fling: <FlingGestureExample />,
    composed: <ComposedGesturesExample />,
    race: <RaceGesturesExample />,
    swipeable: <SwipeableComponent />,
  };
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1, gap: 6 }}>
        <ThemedText type="subtitle" style={{ paddingHorizontal: 16 }}>
          Select an example
        </ThemedText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ maxHeight: 50 }}
          contentContainerStyle={{ gap: 8, marginTop: 3, paddingLeft: 16 }}
        >
          {Object.keys(examples).map((example) => (
            <Button
              key={example}
              onPress={() => setSelectedExample(example)}
              variant={example === selectedExample ? "filled" : "outline"}
            >
              {example}
            </Button>
          ))}
        </ScrollView>
        <View style={{ paddingHorizontal: 16, flex: 1 }}>
          {examples[selectedExample as keyof typeof examples]}
        </View>
      </View>
    </SafeAreaView>
  );
}
