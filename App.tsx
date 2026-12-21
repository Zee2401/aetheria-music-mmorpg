import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

type Tab = 'World' | 'Quests' | 'Hero' | 'Pack' | 'Settings';

const classes = [
  { name: 'Bard', icon: '🎻', stat: 'CHA', color: '#9f7aea' },
  { name: 'Composer', icon: '🎼', stat: 'INT', color: '#53b7d8' },
  { name: 'Instrumentalist', icon: '🎸', stat: 'DEX', color: '#e6a55c' },
  { name: 'Conductor', icon: '🎙️', stat: 'WIS', color: '#e06878' },
  { name: 'Vocalist', icon: '🎤', stat: 'CHA', color: '#63c7a4' },
  { name: 'Rhythm Keeper', icon: '🥁', stat: 'STR', color: '#d9b44a' },
];

const races = [
  { name: 'Human', bonus: '+1 all stats', icon: '◉' },
  { name: 'Elf', bonus: '+2 DEX', icon: '◆' },
  { name: 'Dwarf', bonus: '+2 STR', icon: '⬟' },
  { name: 'Orc', bonus: '+3 CON', icon: '⬢' },
];

const quests = [
  { title: 'The Silent Grove', type: 'Easy', reward: 120, icon: '🌿', xp: 80 },
  { title: 'Echoes Below', type: 'Medium', reward: 260, icon: '♩', xp: 150 },
  { title: 'The Grand Crescendo', type: 'Hard', reward: 620, icon: '🎵', xp: 340 },
];

type Character = { name: string; className: string; race: string; level: number; xp: number; gold: number };

export default function App() {
  const [tab, setTab] = useState<Tab>('World');
  const [character, setCharacter] = useState<Character>({ name: 'Lyra', className: 'Bard', race: 'Elf', level: 12, xp: 68, gold: 1840 });
  const [creating, setCreating] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftClass, setDraftClass] = useState(classes[0]);
  const [draftRace, setDraftRace] = useState(races[0]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [petName, setPetName] = useState('Melo');
  const [audio, setAudio] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('aetheria-character').then((value) => {
      if (value) setCharacter(JSON.parse(value));
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('aetheria-character', JSON.stringify(character)).catch(() => {});
  }, [character]);

  function completeQuest(quest: typeof quests[number]) {
    if (completed.includes(quest.title)) return;
    setCompleted((items) => [...items, quest.title]);
    setCharacter((hero) => ({ ...hero, gold: hero.gold + quest.reward, xp: Math.min(100, hero.xp + 12) }));
  }

  function createCharacter() {
    if (!draftName.trim()) {
      Alert.alert('Name your adventurer', 'A hero needs a name before entering Aetheria.');
      return;
    }
    setCharacter({ name: draftName.trim(), className: draftClass.name, race: draftRace.name, level: 1, xp: 0, gold: 100 });
    setCreating(false);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      {tab === 'World' && <WorldScreen character={character} onQuests={() => setTab('Quests')} />}
      {tab === 'Quests' && <QuestsScreen completed={completed} onComplete={completeQuest} />}
      {tab === 'Hero' && <HeroScreen character={character} petName={petName} onCreate={() => setCreating(true)} />}
      {tab === 'Pack' && <PackScreen />}
      {tab === 'Settings' && <SettingsScreen audio={audio} setAudio={setAudio} petName={petName} setPetName={setPetName} />}

      {creating && <View style={styles.creationOverlay}>
        <View style={styles.creationCard}>
          <Text style={styles.kicker}>CREATE YOUR LEGEND</Text>
          <Text style={styles.creationTitle}>Choose an identity</Text>
          <TextInput value={draftName} onChangeText={setDraftName} placeholder="Character name" placeholderTextColor="#7c879d" style={styles.input} />
          <Text style={styles.choiceLabel}>CLASS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.choiceRow}>
            {classes.map((item) => <Pressable key={item.name} onPress={() => setDraftClass(item)} style={[styles.choice, draftClass.name === item.name && { borderColor: item.color }]}><Text style={styles.choiceIcon}>{item.icon}</Text><Text style={styles.choiceName}>{item.name}</Text></Pressable>)}
          </ScrollView>
          <Text style={styles.choiceLabel}>RACE</Text>
          <View style={styles.raceRow}>{races.map((item) => <Pressable key={item.name} onPress={() => setDraftRace(item)} style={[styles.raceChoice, draftRace.name === item.name && styles.raceActive]}><Text style={styles.raceIcon}>{item.icon}</Text><Text style={styles.raceName}>{item.name}</Text><Text style={styles.bonus}>{item.bonus}</Text></Pressable>)}</View>
          <View style={styles.modalActions}><Pressable onPress={() => setCreating(false)} style={styles.cancel}><Text style={styles.cancelText}>Cancel</Text></Pressable><Pressable onPress={createCharacter} style={styles.begin}><Text style={styles.beginText}>Begin adventure</Text></Pressable></View>
        </View>
      </View>}

      <View style={styles.nav}>{(['World','Quests','Hero','Pack','Settings'] as Tab[]).map((item) => {
        const icons: Record<Tab, string> = { World: '⌂', Quests: '◆', Hero: '♙', Pack: '▦', Settings: '⚙' };
        return <Pressable key={item} onPress={() => setTab(item)} style={[styles.navItem, tab === item && styles.navActive]}><Text style={[styles.navIcon, tab === item && styles.navIconActive]}>{icons[item]}</Text><Text style={[styles.navText, tab === item && styles.navTextActive]}>{item}</Text></Pressable>
      })}</View>
    </SafeAreaView>
  );
}

function WorldScreen({ character, onQuests }: { character: Character; onQuests: () => void }) {
  return <ScrollView contentContainerStyle={styles.screen}>
    <View style={styles.header}><View><Text style={styles.kicker}>AETHERIA · CENTRAL ISLE</Text><Text style={styles.title}>Good evening, {character.name}</Text></View><View style={styles.currency}><Text style={styles.currencyText}>◈ {character.gold}</Text></View></View>
    <View style={styles.heroMap}>
      <Text style={styles.mapMoon}>●</Text><View style={styles.mapGlow}><Text style={styles.mapIcon}>♫</Text></View>
      <View style={styles.mapCard}><Text style={styles.mapEyebrow}>CURRENT LOCATION</Text><Text style={styles.mapTitle}>The Resonant Meadow</Text><Text style={styles.mapText}>A quiet field where every blade of grass hums in harmony.</Text></View>
    </View>
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Nearby adventures</Text><Text style={styles.link}>View map  →</Text></View>
    <Pressable onPress={onQuests} style={styles.featureCard}>
      <View style={styles.featureIcon}><Text style={styles.featureIconText}>♬</Text></View>
      <View style={styles.featureCopy}><Text style={styles.featureKicker}>LIVE EVENT · 18 MIN</Text><Text style={styles.featureTitle}>Moonlit Symphony</Text><Text style={styles.featureText}>Gather at the old amphitheater.</Text></View>
      <Text style={styles.arrow}>›</Text>
    </Pressable>
  </ScrollView>;
}

function QuestsScreen({ completed, onComplete }: { completed: string[]; onComplete: (q: typeof quests[number]) => void }) {
  return <ScrollView contentContainerStyle={styles.screen}>
    <View style={styles.header}><View><Text style={styles.kicker}>YOUR JOURNEY</Text><Text style={styles.title}>Quest journal</Text></View></View>
    {quests.map((quest) => {
      const done = completed.includes(quest.title);
      return <View key={quest.title} style={styles.questCard}><Text style={styles.questIcon}>{quest.icon}</Text><View style={styles.questCopy}><Text style={[styles.difficulty, quest.type === 'Hard' && styles.hard]}>{quest.type}</Text><Text style={styles.questTitle}>{quest.title}</Text><Text style={styles.reward}>+ {quest.xp} XP  ·  ◈ {quest.reward}</Text></View><Pressable disabled={done} onPress={() => onComplete(quest)} style={[styles.questButton, done && styles.done]}><Text style={styles.questButtonText}>{done ? '✓' : 'Start'}</Text></Pressable></View>
    })}
  </ScrollView>;
}

function HeroScreen({ character, petName, onCreate }: { character: Character; petName: string; onCreate: () => void }) {
  const stats = [['STR', 14], ['DEX', 18], ['CON', 12], ['INT', 16], ['WIS', 15], ['CHA', 20]];
  return <ScrollView contentContainerStyle={styles.screen}>
    <View style={styles.heroHeader}><View style={styles.portrait}><Text style={styles.portraitText}>♪</Text></View><View><Text style={styles.kicker}>{character.race.toUpperCase()} · {character.className.toUpperCase()}</Text><Text style={styles.heroName}>{character.name}</Text><Text style={styles.level}>Level {character.level}</Text></View></View>
    <View style={styles.xpBar}><View style={[styles.xpFill, { width: `${character.xp}%` }]} /></View><Text style={styles.xpText}>{character.xp} / 100 XP</Text>
    <Text style={styles.sectionTitleStatic}>Attributes</Text>
    <View style={styles.statsGrid}>{stats.map(([stat, value]) => <View style={styles.stat} key={stat as string}><Text style={styles.statName}>{stat}</Text><Text style={styles.statValue}>{value}</Text></View>)}</View>
    <Text style={styles.sectionTitleStatic}>Companion</Text>
    <View style={styles.petCard}><Text style={styles.petIcon}>🐇</Text><View><Text style={styles.petName}>{petName}</Text><Text style={styles.petType}>Harmonic Hare · Level 8</Text></View></View>
    <Pressable onPress={onCreate} style={styles.outlineButton}><Text style={styles.outlineText}>Create new character</Text></Pressable>
  </ScrollView>;
}

function PackScreen() {
  const items = [['🎻','Moonwood Violin','Epic'],['🧥','Midnight Cloak','Rare'],['📯','Victory Horn','Rare'],['🌙','Starlight Dust','Common']];
  return <ScrollView contentContainerStyle={styles.screen}><View style={styles.header}><View><Text style={styles.kicker}>LOADOUT</Text><Text style={styles.title}>Inventory</Text></View><Text style={styles.currencyText}>24 / 40</Text></View><View style={styles.inventory}>{items.map(([icon, name, rarity]) => <View style={styles.item} key={name}><Text style={styles.itemIcon}>{icon}</Text><Text style={styles.itemName}>{name}</Text><Text style={[styles.rarity, rarity === 'Epic' && styles.epic]}>{rarity}</Text></View>)}</View></ScrollView>;
}

function SettingsScreen({ audio, setAudio, petName, setPetName }: { audio: boolean; setAudio: (v: boolean) => void; petName: string; setPetName: (v: string) => void }) {
  return <ScrollView contentContainerStyle={styles.screen}><View style={styles.header}><View><Text style={styles.kicker}>PREFERENCES</Text><Text style={styles.title}>Settings</Text></View></View><View style={styles.settingCard}><View><Text style={styles.settingTitle}>Adaptive music</Text><Text style={styles.settingText}>Match the soundtrack to nearby actions.</Text></View><Pressable onPress={() => setAudio(!audio)} style={[styles.toggle, audio && styles.toggleOn]}><View style={[styles.toggleKnob, audio && styles.toggleKnobOn]} /></Pressable></View><View style={styles.settingCard}><View style={{ flex: 1 }}><Text style={styles.settingTitle}>Pet name</Text><TextInput value={petName} onChangeText={setPetName} style={styles.petInput} /></View></View><View style={styles.settingCard}><View><Text style={styles.settingTitle}>Cloud save</Text><Text style={styles.settingText}>Protected locally on this device.</Text></View><Text style={styles.synced}>SYNCED</Text></View></ScrollView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#08111f' },
  screen: { minHeight: 720, padding: 22, paddingBottom: 100 },
  header: { height: 70, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { color: '#7ba2b7', fontSize: 9, fontWeight: '800', letterSpacing: 1.8, marginBottom: 5 },
  title: { color: '#edf6ff', fontSize: 25, fontWeight: '800' },
  currency: { paddingHorizontal: 12, height: 34, justifyContent: 'center', borderRadius: 18, borderWidth: 1, borderColor: '#24364d', backgroundColor: '#101c2d' },
  currencyText: { color: '#e5bd72', fontSize: 12, fontWeight: '800' },
  heroMap: { height: 270, marginTop: 8, borderRadius: 20, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#17374a', borderWidth: 1, borderColor: '#2a4b60' },
  mapMoon: { position: 'absolute', right: 28, top: 18, color: '#dbe9ae', fontSize: 13 },
  mapGlow: { position: 'absolute', top: 48, alignSelf: 'center', width: 120, height: 120, alignItems: 'center', justifyContent: 'center', borderRadius: 60, backgroundColor: 'rgba(91,190,176,.16)', borderWidth: 1, borderColor: 'rgba(136,216,196,.25)' },
  mapIcon: { color: '#92c8be', fontSize: 44 },
  mapCard: { margin: 14, padding: 16, borderRadius: 14, backgroundColor: 'rgba(8,17,31,.92)', borderWidth: 1, borderColor: '#315064' },
  mapEyebrow: { color: '#78a0b3', fontSize: 8, fontWeight: '800', letterSpacing: 1.4 },
  mapTitle: { marginTop: 5, color: '#edf7f8', fontSize: 17, fontWeight: '800' },
  mapText: { marginTop: 4, color: '#91a3b4', fontSize: 11, lineHeight: 16 },
  sectionHeader: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: '#dce7f2', fontSize: 15, fontWeight: '800' },
  link: { color: '#77b8cf', fontSize: 10 },
  featureCard: { height: 100, flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 16, borderWidth: 1, borderColor: '#263a50', backgroundColor: '#101c2d' },
  featureIcon: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#1b3044' },
  featureIconText: { color: '#82d1d4', fontSize: 30 },
  featureCopy: { flex: 1, marginLeft: 12 },
  featureKicker: { color: '#d4b16d', fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  featureTitle: { marginTop: 5, color: '#edf5fb', fontSize: 15, fontWeight: '800' },
  featureText: { marginTop: 3, color: '#8294a7', fontSize: 10 },
  arrow: { color: '#6f8297', fontSize: 28 },
  questCard: { height: 105, flexDirection: 'row', alignItems: 'center', marginBottom: 10, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#24384c', backgroundColor: '#101b2b' },
  questIcon: { width: 72, height: 72, textAlign: 'center', textAlignVertical: 'center', borderRadius: 12, backgroundColor: '#17283a', fontSize: 30, overflow: 'hidden' },
  questCopy: { flex: 1, marginHorizontal: 12 },
  difficulty: { color: '#67c2a2', fontSize: 8, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  hard: { color: '#e18a78' },
  questTitle: { marginTop: 5, color: '#edf5fb', fontSize: 13, fontWeight: '800' },
  reward: { marginTop: 7, color: '#8498ab', fontSize: 9 },
  questButton: { width: 54, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#6db2c5' },
  questButtonText: { color: '#09111f', fontSize: 10, fontWeight: '900' },
  done: { backgroundColor: '#263d44' },
  heroHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  portrait: { width: 86, height: 86, alignItems: 'center', justifyContent: 'center', marginRight: 16, borderRadius: 43, borderWidth: 1, borderColor: '#4a7181', backgroundColor: '#183747' },
  portraitText: { color: '#9ed5dc', fontSize: 42 },
  heroName: { color: '#edf5fb', fontSize: 26, fontWeight: '900' },
  level: { marginTop: 4, color: '#8ba2b4', fontSize: 11 },
  xpBar: { height: 7, overflow: 'hidden', borderRadius: 4, backgroundColor: '#17283a' },
  xpFill: { height: '100%', borderRadius: 4, backgroundColor: '#69c4d2' },
  xpText: { marginTop: 7, color: '#71889c', fontSize: 9, textAlign: 'right' },
  sectionTitleStatic: { marginTop: 28, marginBottom: 10, color: '#dce7f2', fontSize: 15, fontWeight: '800' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: { width: '31%', height: 70, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: '#26384d', backgroundColor: '#101b2b' },
  statName: { color: '#72889e', fontSize: 9, fontWeight: '800' },
  statValue: { marginTop: 6, color: '#dfeaf4', fontSize: 19, fontWeight: '900' },
  petCard: { height: 82, flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#26384d', backgroundColor: '#101b2b' },
  petIcon: { width: 58, height: 58, marginRight: 12, textAlign: 'center', textAlignVertical: 'center', borderRadius: 29, backgroundColor: '#1a303d', fontSize: 28, overflow: 'hidden' },
  petName: { color: '#edf5fb', fontSize: 14, fontWeight: '800' },
  petType: { marginTop: 5, color: '#8398ab', fontSize: 10 },
  outlineButton: { height: 44, alignItems: 'center', justifyContent: 'center', marginTop: 18, borderRadius: 10, borderWidth: 1, borderColor: '#31536a' },
  outlineText: { color: '#85b7c8', fontSize: 11, fontWeight: '800' },
  inventory: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  item: { width: '48%', height: 150, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1, borderColor: '#26384d', backgroundColor: '#101b2b' },
  itemIcon: { fontSize: 42 },
  itemName: { marginTop: 12, color: '#dde7f1', fontSize: 11, fontWeight: '800' },
  rarity: { marginTop: 5, color: '#8298aa', fontSize: 8, fontWeight: '800', textTransform: 'uppercase' },
  epic: { color: '#b58de2' },
  settingCard: { minHeight: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#26384d', backgroundColor: '#101b2b' },
  settingTitle: { color: '#edf5fb', fontSize: 13, fontWeight: '800' },
  settingText: { marginTop: 5, color: '#8196a8', fontSize: 10 },
  toggle: { width: 46, height: 26, justifyContent: 'center', padding: 3, borderRadius: 13, backgroundColor: '#26384b' },
  toggleOn: { backgroundColor: '#55a4b5' },
  toggleKnob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#94a1af' },
  toggleKnobOn: { alignSelf: 'flex-end', backgroundColor: '#d9edf1' },
  petInput: { height: 38, marginTop: 8, paddingHorizontal: 10, borderRadius: 7, borderWidth: 1, borderColor: '#2a4055', color: '#dce7f2', backgroundColor: '#0b1524' },
  synced: { color: '#68c6a2', fontSize: 8, fontWeight: '800' },
  nav: { position: 'absolute', left: 10, right: 10, bottom: 8, height: 68, flexDirection: 'row', borderRadius: 18, borderWidth: 1, borderColor: '#294156', backgroundColor: 'rgba(12,24,38,.97)' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  navActive: { backgroundColor: 'rgba(91,170,195,.10)' },
  navIcon: { color: '#6f8295', fontSize: 17 },
  navIconActive: { color: '#76bdd1' },
  navText: { marginTop: 4, color: '#71869a', fontSize: 8 },
  navTextActive: { color: '#98cad9', fontWeight: '800' },
  creationOverlay: { position: 'absolute', inset: 0, zIndex: 20, justifyContent: 'flex-end', backgroundColor: 'rgba(3,8,16,.82)', padding: 10 },
  creationCard: { maxHeight: '92%', padding: 18, borderRadius: 18, borderWidth: 1, borderColor: '#35516a', backgroundColor: '#101c2d' },
  creationTitle: { color: '#edf5fb', fontSize: 21, fontWeight: '900', marginBottom: 14 },
  input: { height: 48, paddingHorizontal: 12, borderRadius: 9, borderWidth: 1, borderColor: '#2d455a', color: '#e8f1f7', backgroundColor: '#0a1524' },
  choiceLabel: { marginTop: 14, marginBottom: 8, color: '#71899d', fontSize: 8, fontWeight: '800', letterSpacing: 1.3 },
  choiceRow: { maxHeight: 82 },
  choice: { width: 82, height: 78, alignItems: 'center', justifyContent: 'center', marginRight: 7, borderRadius: 10, borderWidth: 1, borderColor: '#26384d', backgroundColor: '#101a28' },
  choiceIcon: { fontSize: 24 },
  choiceName: { marginTop: 5, color: '#aebed0', fontSize: 8, textAlign: 'center' },
  raceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  raceChoice: { width: '23%', height: 68, alignItems: 'center', justifyContent: 'center', borderRadius: 9, borderWidth: 1, borderColor: '#26384d', backgroundColor: '#101a28' },
  raceActive: { borderColor: '#67bbcf' },
  raceIcon: { color: '#87baca', fontSize: 17 },
  raceName: { marginTop: 4, color: '#b8c6d4', fontSize: 9, fontWeight: '800' },
  bonus: { marginTop: 3, color: '#71869a', fontSize: 7 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 14 },
  cancel: { height: 40, justifyContent: 'center', paddingHorizontal: 14 },
  cancelText: { color: '#8498aa', fontSize: 11 },
  begin: { height: 40, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 9, backgroundColor: '#69b8ca' },
  beginText: { color: '#09111f', fontSize: 11, fontWeight: '900' },
});
