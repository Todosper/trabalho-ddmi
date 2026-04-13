import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Modal } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { db } from '../firebase';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { theme } from '../theme';

interface Recipe {
  id: string;
  name: string;
  ingredients: string;
  instructions: string;
  date: string;
}

interface RecipeDetailScreenProps {
  route: any;
  navigation: any;
}

const RecipeDetailScreen: React.FC<RecipeDetailScreenProps> = ({ route, navigation }) => {
  const { recipe, startEditing } = route.params || {};
  const [name, setName] = useState(recipe.name);
  const [ingredients, setIngredients] = useState(recipe.ingredients);
  const [instructions, setInstructions] = useState(recipe.instructions);
  const [date, setDate] = useState(new Date(recipe.date));
  const [showPicker, setShowPicker] = useState(false);
  const [isEditing, setIsEditing] = useState(startEditing ?? false);
  const [showModal, setShowModal] = useState(false);

  const handleSave = async () => {
    await updateDoc(doc(db, 'recipes', recipe.id), {
      name,
      ingredients,
      instructions,
      date: date.toISOString().split('T')[0],
    });
    setIsEditing(false);
    navigation.goBack();
  };

  const handleDelete = async () => {
    await deleteDoc(doc(db, 'recipes', recipe.id));
    navigation.goBack();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{name}</Text>
      {isEditing ? (
        <>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            value={ingredients}
            onChangeText={setIngredients}
            multiline
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            value={instructions}
            onChangeText={setInstructions}
            multiline
          />
          <TouchableOpacity style={styles.input} onPress={() => setShowPicker(true)}>
            <Text>{date.toISOString().split('T')[0]}</Text>
          </TouchableOpacity>
          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onDateChange}
            />
          )}
          <TouchableOpacity style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>Salvar</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.sectionTitle}>Ingredientes</Text>
          <Text style={styles.text}>{ingredients}</Text>
          <Text style={styles.sectionTitle}>Modo de preparo</Text>
          <Text style={styles.text}>{instructions}</Text>
          <Text style={styles.sectionTitle}>Data</Text>
          <Text style={styles.text}>{recipe.date}</Text>
        </>
      )}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>Tem certeza que deseja excluir?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowModal(false)}>
              <MaterialIcons name="cancel" size={24} color="#666" style={styles.buttonIcon} />
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmDeleteButton} onPress={handleDelete}>
              <MaterialIcons name="delete-forever" size={24} color="#fff" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: theme.spacing.large,
    marginBottom: theme.spacing.medium,
    color: theme.colors.primary,
  },
  text: {
    fontSize: 16,
    marginBottom: theme.spacing.large,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    color: theme.colors.text,
  },
  input: {
    borderColor: theme.colors.secondary,
    borderWidth: 1,
    borderRadius: theme.borderRadius.medium,
    padding: theme.spacing.medium,
    marginBottom: theme.spacing.medium,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.large,
  },
  editButton: {
    backgroundColor: theme.colors.secondary,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    flex: 1,
    alignItems: 'center',
    marginRight: theme.spacing.medium,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  deleteButton: {
    backgroundColor: theme.colors.error,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    flex: 1,
    alignItems: 'center',
    marginLeft: theme.spacing.medium,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  button: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    alignItems: 'center',
    marginTop: theme.spacing.large,
  },
  buttonText: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonIcon: {
    marginRight: theme.spacing.medium,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.xlarge,
    borderRadius: theme.borderRadius.xlarge,
    width: '80%',
    alignItems: 'center',
    shadowColor: theme.colors.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalText: {
    fontSize: 18,
    marginBottom: theme.spacing.large,
    textAlign: 'center',
    color: theme.colors.text,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  cancelButton: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.secondary,
    borderWidth: 1,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    flex: 1,
    alignItems: 'center',
    marginRight: theme.spacing.medium,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  cancelText: {
    color: theme.colors.textSecondary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  confirmDeleteButton: {
    backgroundColor: theme.colors.error,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    flex: 1,
    alignItems: 'center',
    marginLeft: theme.spacing.medium,
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

export default RecipeDetailScreen;