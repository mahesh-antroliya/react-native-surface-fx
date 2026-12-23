import React, {useState} from 'react';
import {Platform, ScrollView, StyleSheet, Text, View} from 'react-native';
import {
  ElevatedView,
  FilterView,
  GlowView,
  InnerShadowView,
  NeumorphicView,
  PressableSurface,
} from 'react-native-surface-fx';

const Title = ({children, dark}) => <Text style={[s.title, dark && {color: '#2b3442'}]}>{children}</Text>;

export function Glow() {
  return (
    <>
      <Title>GlowView</Title>
      <View style={s.row}>
        <GlowView color="#7c5cff" style={s.glowCard}>
          <Text style={s.light}>static</Text>
        </GlowView>
        <GlowView color="#00e0ff" pulse style={s.glowCard}>
          <Text style={s.light}>pulse</Text>
        </GlowView>
        <GlowView color="#ff3d81" intensity={1.6} radius={24} style={[s.glowCard, {borderRadius: 40}]}>
          <Text style={s.light}>strong</Text>
        </GlowView>
      </View>
    </>
  );
}

export function Pressables() {
  const [count, setCount] = useState(0);
  return (
    <>
      <Title>PressableSurface</Title>
      <View style={s.row}>
        <PressableSurface onPress={() => setCount(c => c + 1)} style={s.button}>
          <Text style={s.buttonText}>Pressed {count}</Text>
        </PressableSurface>
        <PressableSurface glowColor="#00e0ff" glowOnInteraction={false} style={[s.button, {backgroundColor: '#1b2a4a'}]}>
          <Text style={s.light}>Glow</Text>
        </PressableSurface>
        <PressableSurface disabled style={s.button}>
          <Text style={s.buttonText}>Disabled</Text>
        </PressableSurface>
      </View>
    </>
  );
}

export function Elevation() {
  return (
    <View style={s.lightPanel}>
      <Title dark>ElevatedView 1 · 4 · 12 · 24</Title>
      <View style={s.row}>
        {[1, 4, 12, 24].map(level => (
          <ElevatedView key={level} level={level} style={s.elev}>
            <Text style={s.dark}>{level}</Text>
          </ElevatedView>
        ))}
      </View>
    </View>
  );
}

export function Neumorphic() {
  return (
    <View style={[s.lightPanel, {backgroundColor: '#e0e5ec'}]}>
      <Title dark>NeumorphicView + InnerShadowView</Title>
      <View style={s.row}>
        <NeumorphicView style={s.neu}>
          <Text style={s.dark}>raised</Text>
        </NeumorphicView>
        <NeumorphicView variant="pressed" style={s.neu}>
          <Text style={s.dark}>pressed</Text>
        </NeumorphicView>
        <NeumorphicView distance={10} style={[s.neu, {borderRadius: 40}]}>
          <Text style={s.dark}>round</Text>
        </NeumorphicView>
      </View>
      <InnerShadowView blur={10} opacity={0.3} style={s.field}>
        <Text style={{color: '#7a8494'}}>Inner shadow field</Text>
      </InnerShadowView>
    </View>
  );
}

const PRESETS = [null, 'dimmed', 'highlight', 'pressed', 'disabled', 'noir', 'vintage', 'frosted'];

export function Filters() {
  return (
    <>
      <Title>FilterView presets · {Platform.OS}</Title>
      <View style={[s.row, {flexWrap: 'wrap'}]}>
        {PRESETS.map(p => (
          <View key={String(p)} style={{alignItems: 'center', marginBottom: 12}}>
            <FilterView filter={p} style={s.tile}>
              <View style={[s.swatch, {backgroundColor: '#ff6b35', top: 8, left: 8}]} />
              <View style={[s.swatch, {backgroundColor: '#2ec4b6', bottom: 8, right: 8}]} />
              <Text style={s.tileText}>Aa</Text>
            </FilterView>
            <Text style={s.caption}>{p ?? 'none'}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

export default function App() {
  // A plain View keeps the example dependency-free; in an app, use react-native-safe-area-context.
  return (
    <View style={{flex: 1, backgroundColor: '#0d0f1a', paddingTop: 54}}>
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}}>
        <Text style={s.h1}>surface-fx</Text>
        <Glow />
        <Pressables />
        <Elevation />
        <Neumorphic />
        <Filters />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  h1: {color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 8},
  title: {color: '#9aa3b8', fontSize: 13, fontWeight: '600', marginTop: 24, marginBottom: 16, textTransform: 'uppercase'},
  row: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  light: {color: '#fff', fontWeight: '600'},
  dark: {color: '#2b3442', fontWeight: '600'},
  glowCard: {width: 92, height: 80, borderRadius: 18, backgroundColor: '#161a2e', alignItems: 'center', justifyContent: 'center'},
  button: {paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14, backgroundColor: '#ffffff'},
  buttonText: {color: '#1d2433', fontWeight: '700'},
  lightPanel: {backgroundColor: '#f4f5f7', borderRadius: 20, padding: 16, marginTop: 24},
  elev: {width: 62, height: 62, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginVertical: 8},
  neu: {width: 86, height: 80, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginVertical: 12},
  field: {marginTop: 16, height: 48, borderRadius: 14, backgroundColor: '#e0e5ec', justifyContent: 'center', paddingHorizontal: 14},
  tile: {width: 76, height: 76, borderRadius: 14, backgroundColor: '#3a86ff', alignItems: 'center', justifyContent: 'center'},
  swatch: {position: 'absolute', width: 30, height: 30, borderRadius: 15},
  tileText: {color: '#fff', fontSize: 22, fontWeight: '800'},
  caption: {color: '#9aa3b8', fontSize: 11, marginTop: 6},
});
