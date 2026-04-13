import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { db, auth } from '../firebase';
import { collection, getDocs, query, where, deleteDoc, doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { theme } from '../theme';

interface Recipe {
  id: string;
  name: string;
  ingredients: string;
  instructions: string;
  date: string;
}

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showOptionModal, setShowOptionModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      fetchRecipes();
    }, [])
  );

  const fetchRecipes = async () => {
    const user = auth.currentUser;
    if (user) {
      const q = query(collection(db, 'recipes'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const recipesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Recipe));
      setRecipes(recipesData);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigation.navigate('Login');
  };

  const closeOptionModal = () => {
    setShowOptionModal(false);
    setSelectedRecipe(null);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedRecipe(null);
  };

  const handleViewRecipe = () => {
    if (!selectedRecipe) return;
    closeOptionModal();
    navigation.navigate('RecipeDetail', { recipe: selectedRecipe, startEditing: false });
  };

  const handleEditRecipe = () => {
    if (!selectedRecipe) return;
    closeOptionModal();
    navigation.navigate('RecipeDetail', { recipe: selectedRecipe, startEditing: true });
  };

  const handleDeleteRecipe = async () => {
    if (!selectedRecipe) return;
    await deleteDoc(doc(db, 'recipes', selectedRecipe.id));
    closeDeleteModal();
    fetchRecipes();
  };

  const confirmDeleteRecipe = () => {
    setShowOptionModal(false);
    setShowDeleteModal(true);
  };

  const renderRecipe = ({ item }: { item: Recipe }) => {
    const handlePress = () => {
      setSelectedRecipe(item);
      setShowOptionModal(true);
    };

    return (
      <TouchableOpacity style={styles.card} onPress={handlePress}>
        <View style={styles.cardContent}>
          <View>
            <Text style={styles.recipeName}>{item.name}</Text>
            <Text style={styles.recipeDate}>{item.date}</Text>
          </View>
          <MaterialIcons name="restaurant" size={40} color="#ff4500" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Minhas Receitas</Text>
        <TouchableOpacity onPress={handleLogout}>
          <MaterialIcons name="logout" size={24} color="#ff4500" />
        </TouchableOpacity>
      </View>
      <FlatList
        data={recipes}
        renderItem={renderRecipe}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
      <Modal transparent visible={showOptionModal} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>O que deseja fazer?</Text>
            <Text style={styles.modalMessage}>Escolha como você quer acessar a receita.</Text>
            <Pressable style={styles.modalButton} onPress={handleViewRecipe}>
              <Text style={styles.modalButtonText}>Ver receita</Text>
            </Pressable>
            <Pressable style={[styles.modalButton, styles.modalButtonSecondary]} onPress={handleEditRecipe}>
              <Text style={[styles.modalButtonText, styles.modalButtonSecondaryText]}>Editar</Text>
            </Pressable>
            <Pressable style={[styles.modalButton, styles.modalButtonSecondary]} onPress={confirmDeleteRecipe}>
              <Text style={[styles.modalButtonText, styles.modalButtonSecondaryText]}>Excluir</Text>
            </Pressable>
            <Pressable style={[styles.modalButton, styles.modalButtonCancel]} onPress={closeOptionModal}>
              <Text style={[styles.modalButtonText, styles.modalButtonCancelText]}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <Modal transparent visible={showDeleteModal} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Excluir receita?</Text>
            <Text style={styles.modalMessage}>Tem certeza que deseja excluir esta receita?</Text>
            <Pressable style={styles.modalButton} onPress={handleDeleteRecipe}>
              <Text style={styles.modalButtonText}>Excluir</Text>
            </Pressable>
            <Pressable style={[styles.modalButton, styles.modalButtonCancel]} onPress={closeDeleteModal}>
              <Text style={[styles.modalButtonText, styles.modalButtonCancelText]}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddRecipe')}>
        <MaterialIcons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.large,
    backgroundColor: theme.colors.surface,
    shadowColor: theme.colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  logout: {
    color: '#ff4500',
  },
  list: {
    padding: theme.spacing.large,
  },
  card: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.medium,
    marginBottom: theme.spacing.medium,
    borderRadius: theme.borderRadius.large,
    shadowColor: theme.colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recipeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  recipeDate: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  addButton: {
    position: 'absolute',
    bottom: theme.spacing.large,
    right: theme.spacing.large,
    backgroundColor: theme.colors.primary,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '85%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.large,
    padding: theme.spacing.large,
    alignItems: 'center',
    shadowColor: theme.colors.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.small,
  },
  modalMessage: {
    fontSize: 16,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.large,
  },
  modalButton: {
    width: '100%',
    paddingVertical: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    marginBottom: theme.spacing.medium,
  },
  modalButtonSecondary: {
    backgroundColor: theme.colors.secondary,
  },
  modalButtonCancel: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.secondary,
  },
  modalButtonText: {
    color: theme.colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalButtonSecondaryText: {
    color: theme.colors.text,
  },
  modalButtonCancelText: {
    color: theme.colors.text,
  },
});

export default HomeScreen;