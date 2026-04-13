import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { db, auth } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { theme } from '../theme';

interface AddRecipeScreenProps {
  navigation: any;
}

const AddRecipeScreen: React.FC<AddRecipeScreenProps> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const handleSave = async () => {
    const user = auth.currentUser;
    if (user) {
      await addDoc(collection(db, 'recipes'), {
        name,
        ingredients,
        instructions,
        date: date.toISOString().split('T')[0],
        userId: user.uid,
      });
      navigation.goBack();
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Nova Receita</Text>
      <View style={styles.inputContainer}>
        <MaterialIcons name="title" size={24} color="#ff4500" style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Nome da receita"
          value={name}
          onChangeText={setName}
        />
      </View>
      <View style={styles.inputContainer}>
        <MaterialIcons name="list" size={24} color="#ff4500" style={styles.icon} />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Ingredientes"
          value={ingredients}
          onChangeText={setIngredients}
          multiline
        />
      </View>
      <View style={styles.inputContainer}>
        <MaterialIcons name="description" size={24} color="#ff4500" style={styles.icon} />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Modo de preparo"
          value={instructions}
          onChangeText={setInstructions}
          multiline
        />
      </View>
      <View style={styles.inputContainer}>
        <MaterialIcons name="calendar-today" size={24} color="#ff4500" style={styles.icon} />
        <TouchableOpacity style={styles.input} onPress={() => setShowPicker(true)}>
          <Text>{date.toISOString().split('T')[0]}</Text>
        </TouchableOpacity>
      </View>
      {showPicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}
      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <MaterialIcons name="save" size={24} color="#fff" style={styles.buttonIcon} />
        <Text style={styles.buttonText}>Salvar receita</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.large,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: theme.spacing.large,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.medium,
  },
  icon: {
    marginRight: theme.spacing.medium,
  },
  input: {
    flex: 1,
    borderColor: theme.colors.secondary,
    borderWidth: 1,
    borderRadius: theme.borderRadius.medium,
    padding: theme.spacing.medium,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: theme.spacing.large,
  },
  buttonIcon: {
    marginRight: theme.spacing.medium,
  },
  buttonText: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default AddRecipeScreen;