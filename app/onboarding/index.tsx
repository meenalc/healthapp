import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore, PreferenceProfile } from '../../src/store/userStore';
import { savePreferenceProfile } from '../../src/db';

export default function OnboardingScreen() {
  const router = useRouter();
  const { preferences, setPreferences, setOnboarded } = useUserStore();

  const [dietaryStyle, setDietaryStyle] = useState(preferences.dietary_style);
  const [allergies, setAllergies] = useState(preferences.allergies.join(', '));
  const [householdSize, setHouseholdSize] = useState(String(preferences.household_size));
  const [budget, setBudget] = useState(String(preferences.weekly_budget_usd));

  const handleSave = async () => {
    const updatedPrefs: Partial<PreferenceProfile> = {
      dietary_style: dietaryStyle,
      allergies: allergies.split(',').map(s => s.trim()).filter(Boolean),
      household_size: parseInt(householdSize) || 1,
      weekly_budget_usd: parseInt(budget) || 100,
    };

    setPreferences(updatedPrefs);
    const finalPrefs = { ...preferences, ...updatedPrefs };

    await savePreferenceProfile(JSON.stringify(finalPrefs));
    setOnboarded(true);

    router.replace('/');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Welcome to NourishAI</Text>
      <Text style={styles.subtitle}>Let's set up your profile to generate personalized meal plans.</Text>

      <Text style={styles.label}>Dietary Style</Text>
      <TextInput
        style={styles.input}
        value={dietaryStyle}
        onChangeText={setDietaryStyle}
        placeholder="e.g., omnivore, vegetarian, pescatarian"
      />

      <Text style={styles.label}>Allergies (comma separated)</Text>
      <TextInput
        style={styles.input}
        value={allergies}
        onChangeText={setAllergies}
        placeholder="e.g., peanuts, dairy"
      />

      <Text style={styles.label}>Household Size</Text>
      <TextInput
        style={styles.input}
        value={householdSize}
        onChangeText={setHouseholdSize}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Weekly Budget ($)</Text>
      <TextInput
        style={styles.input}
        value={budget}
        onChangeText={setBudget}
        keyboardType="numeric"
      />

      <View style={styles.buttonContainer}>
        <Button title="Save & Continue" onPress={handleSave} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  buttonContainer: {
    marginTop: 40,
  },
});
