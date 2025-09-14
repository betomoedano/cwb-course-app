import {
  NativeTabs,
  Icon,
  Label,
  Badge,
  VectorIcon,
} from "expo-router/unstable-native-tabs";

import React from "react";

export default function TabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Label>Home</Label>
        <Icon sf="house.fill" drawable="arrow_down_float" />
        <Badge>1</Badge>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="gestures-animations">
        <Label>Gest/Anim</Label>
        <Icon sf="arrow.down.left.and.arrow.up.right" drawable="btn_minus" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="chat">
        <Label>AI Chat</Label>
        <Icon sf="message" drawable="arrow_down_float" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <Label>API Routes</Label>
        <Icon sf="square.2.layers.3d" drawable="arrow_down_float" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="variables">
        <Label>Env Variables</Label>
        <Icon sf="lock" drawable="arrow_down_float" />
      </NativeTabs.Trigger>

      {/* <NativeTabs.Trigger name="admin">
        <Label>Admin</Label>
        <Icon sf="person" drawable="arrow_down_float" />
      </NativeTabs.Trigger> */}
    </NativeTabs>
  );
}
