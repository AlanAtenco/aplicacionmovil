import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";

const API_URL = "https://novenosis.xyz:3005/api_peliculas/usuarios";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [authToken, setAuthToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editID, setEditID] = useState(null);

  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("usuario");
  const [estado, setEstado] = useState("activo");

  useEffect(() => {
    obtenerAuthToken();
    obtenerUsuarios();
  }, []);

  const obtenerAuthToken = async () => {
    try {
      const datos = await AsyncStorage.getItem("usuario");
      if (!datos) return;
      const parseado = JSON.parse(datos);
      setAuthToken(parseado.token);
      setIsAdmin(parseado.rol === "admin");
    } catch (error) {
      console.error("Error al obtener token:", error);
    }
  };

  const obtenerUsuarios = async () => {
    try {
      const res = await fetch(API_URL, {
        headers: { Authorization: "Back " + authToken },
      });
      const data = await res.json();
      if (res.ok) setUsuarios(data);
      else Alert.alert("Error", data.msj || "Error desconocido");
    } catch (error) {
      Alert.alert("Error", "No se pudieron cargar los usuarios");
    }
  };

  const agregarUsuario = async () => {
    if (!usuario || !rol || !estado)
      return Alert.alert(
        "Error",
        "Los campos de usuario, rol y estado son obligatorios"
      );
    if (!authToken) return Alert.alert("Error", "Token inválido");

    const nuevo = { usuario, rol, estado };
    if (password) nuevo.password = password;

    try {
      const res = await fetch(`${API_URL}/insercion`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Back " + authToken,
        },
        body: JSON.stringify(nuevo),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msj || "Error al agregar usuario");

      cerrarModal();
      obtenerUsuarios();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const editarUsuario = async () => {
    if (!usuario || !rol || !estado)
      return Alert.alert(
        "Error",
        "Los campos de usuario, rol y estado son obligatorios"
      );
    if (!authToken) return Alert.alert("Error", "Token inválido");

    const actualizado = { usuario, rol, estado };
    if (password) actualizado.password = password;

    try {
      const res = await fetch(`${API_URL}/actualizar/${editID}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Back " + authToken,
        },
        body: JSON.stringify(actualizado),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msj || "Error al actualizar usuario");

      cerrarModal();
      obtenerUsuarios();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const eliminarUsuario = async (id) => {
    if (!authToken) return;
    Alert.alert("Confirmación", "¿Seguro que quieres eliminar este usuario?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await fetch(`${API_URL}/eliminar/${id}`, {
              method: "DELETE",
              headers: { Authorization: "Back " + authToken },
            });
            const data = await res.json();
            if (!res.ok)
              throw new Error(data.msj || "Error al eliminar usuario");
            obtenerUsuarios();
          } catch (error) {
            Alert.alert("Error", error.message);
          }
        },
      },
    ]);
  };

  const cargarParaEditar = (item) => {
    setEditID(item._id);
    setUsuario(item.usuario);
    setPassword("");
    setRol(item.rol);
    setEstado(item.estado);
    setModalVisible(true);
  };

  const cerrarModal = () => {
    setEditID(null);
    setUsuario("");
    setPassword("");
    setRol("usuario");
    setEstado("activo");
    setModalVisible(false);
  };

  const rolColor = (r) => (r === "admin" ? "#FFD700" : "#fff");
  const estadoColor = (e) => (e === "activo" ? "#00FF00" : "#FF4C4C");

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: 140 }}
      style={styles.container}
    >
      <Text style={styles.title}>USUARIOS</Text>

      {isAdmin && (
        <TouchableOpacity
          style={styles.btnAdd}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.btnAddText}>➕ Agregar Usuario</Text>
        </TouchableOpacity>
      )}

      {usuarios.map((item) => (
        <View key={item._id} style={styles.card}>
          <Text style={styles.cardTitle}>{item.usuario}</Text>
          <Text style={{ color: rolColor(item.rol) }}>Rol: {item.rol}</Text>
          <Text style={{ color: estadoColor(item.estado) }}>
            Estado: {item.estado}
          </Text>

          {isAdmin && (
            <View style={styles.adminButtons}>
              <TouchableOpacity
                onPress={() => cargarParaEditar(item)}
                style={styles.editBtn}
              >
                <Text style={styles.editText}>✏</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => eliminarUsuario(item._id)}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteText}>🗑</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}

      {/* MODAL */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.title}>
              {editID ? "Editar Usuario" : "Nuevo Usuario"}
            </Text>

            <TextInput
              placeholder="Usuario"
              style={styles.input}
              value={usuario}
              onChangeText={setUsuario}
            />
            <TextInput
              placeholder="Contraseña (dejar en blanco para no cambiar)"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <Text style={styles.label}>Rol</Text>
            <Picker
              selectedValue={rol}
              onValueChange={(value) => setRol(value)}
              style={styles.picker}
            >
              <Picker.Item label="Usuario" value="usuario" />
              <Picker.Item label="Admin" value="admin" />
            </Picker>

            <Text style={styles.label}>Estado</Text>
            <Picker
              selectedValue={estado}
              onValueChange={(value) => setEstado(value)}
              style={styles.picker}
            >
              <Picker.Item label="Activo" value="activo" />
              <Picker.Item label="Inactivo" value="inactivo" />
            </Picker>

            <TouchableOpacity
              style={styles.btnAdd}
              onPress={editID ? editarUsuario : agregarUsuario}
            >
              <Text style={styles.btnAddText}>
                {editID ? "Actualizar" : "Agregar"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnAdd, { backgroundColor: "#444" }]}
              onPress={cerrarModal}
            >
              <Text style={styles.btnAddText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", padding: 10 },
  title: {
    color: "#E50914",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  card: { backgroundColor: "#111", padding: 15, marginBottom: 15, borderRadius: 8 },
  cardTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  adminButtons: { flexDirection: "row", justifyContent: "flex-start", marginTop: 10 },
  editBtn: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: "#FFD700", borderRadius: 6, marginRight: 10 },
  deleteBtn: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: "#FF4C4C", borderRadius: 6 },
  editText: { color: "#000", fontWeight: "bold" },
  deleteText: { color: "#fff", fontWeight: "bold" },
  btnAdd: { backgroundColor: "#E50914", padding: 12, marginVertical: 10, borderRadius: 8 },
  btnAddText: { textAlign: "center", color: "#fff", fontWeight: "bold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
  modalContainer: { backgroundColor: "#222", borderRadius: 12, padding: 20 },
  input: { backgroundColor: "#fff", marginVertical: 8, padding: 10, borderRadius: 6 },
  picker: { backgroundColor: "#333", color: "#fff", marginVertical: 8 },
  label: { color: "#fff", marginTop: 10 },
});
