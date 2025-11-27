import React, { useState, useEffect } from "react"; 
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
  Dimensions,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";

const API_URL = "https://novenosis.xyz:3005/api_peliculas/caricatura";
const screenWidth = Dimensions.get("window").width;

export default function Caricatura() {
  const [caricaturas, setCaricaturas] = useState([]);
  const [authToken, setAuthToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editID, setEditID] = useState(null);
  const [pelicula, setPelicula] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fecha, setFecha] = useState("");
  const [imagenUrl, setImagenUrl] = useState("");

  // Estado para DatePicker
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    obtenerRolUsuario();
    obtenerCaricaturas();
  }, []);

  const obtenerRolUsuario = async () => {
    try {
      const datos = await AsyncStorage.getItem("usuario");
      if (!datos) return;
      const parseado = JSON.parse(datos);
      setAuthToken(parseado.token);
      setIsAdmin(parseado.rol === "admin");
    } catch (error) {
      console.error("Error al obtener rol de usuario:", error);
    }
  };

  const obtenerCaricaturas = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setCaricaturas(data);
    } catch (error) {
      Alert.alert("Error", "No se pudieron cargar las caricaturas");
    }
  };

  const formatearFechaGuardado = (fechaISO) => {
    const [anio, mes, dia] = fechaISO.split("-");
    const meses = [
      "enero","febrero","marzo","abril","mayo","junio",
      "julio","agosto","septiembre","octubre","noviembre","diciembre"
    ];
    return `${dia}-${meses[parseInt(mes,10)-1]}-${anio}`;
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) {
      const yyyy = selectedDate.getFullYear();
      const mm = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const dd = String(selectedDate.getDate()).padStart(2, "0");
      setFecha(`${yyyy}-${mm}-${dd}`);
    }
  };

  const agregarCaricatura = async () => {
    if (!pelicula || !descripcion || !fecha || !imagenUrl) {
      Alert.alert("Error", "Todos los campos son obligatorios");
      return;
    }
    if (!authToken) return Alert.alert("Error", "Token inválido");
    const nueva = { pelicula, descripcion, fecha: formatearFechaGuardado(fecha), imagenUrl };
    try {
      const res = await fetch(`${API_URL}/insercion`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Back " + authToken },
        body: JSON.stringify(nueva),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msj || "Error al agregar caricatura");
      cerrarModal();
      obtenerCaricaturas();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const editarCaricatura = async () => {
    if (!pelicula || !descripcion || !fecha || !imagenUrl) {
      Alert.alert("Error", "Todos los campos son obligatorios");
      return;
    }
    if (!authToken) return Alert.alert("Error", "Token inválido");
    const actualizado = { pelicula, descripcion, fecha: formatearFechaGuardado(fecha), imagenUrl };
    try {
      const res = await fetch(`${API_URL}/actualizar/${editID}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": "Back " + authToken },
        body: JSON.stringify(actualizado),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msj || "Error al actualizar caricatura");
      cerrarModal();
      obtenerCaricaturas();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const eliminarCaricatura = async (id) => {
    if (!authToken) return;
    try {
      const res = await fetch(`${API_URL}/eliminar/${id}`, {
        method: "DELETE",
        headers: { "Authorization": "Back " + authToken }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msj);
      obtenerCaricaturas();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const cargarParaEditar = (item) => {
    setEditID(item._id);
    setPelicula(item.pelicula);
    setDescripcion(item.descripcion);
    setFecha(item.fecha);
    setImagenUrl(item.imagenUrl);
    setModalVisible(true);
  };

  const cerrarModal = () => {
    setEditID(null);
    setPelicula("");
    setDescripcion("");
    setFecha("");
    setImagenUrl("");
    setModalVisible(false);
  };

  const cardWidth = (screenWidth - 40) / 2;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 160 }} style={styles.container}>
      <Text style={styles.title}>CARICATURAS</Text>

      {isAdmin && (
        <TouchableOpacity style={styles.btnAdd} onPress={() => setModalVisible(true)}>
          <Text style={styles.btnAddText}>➕ Agregar Caricatura</Text>
        </TouchableOpacity>
      )}

      <View style={styles.grid}>
        {caricaturas.map((item) => (
          <View key={item._id} style={[styles.card, { width: cardWidth }]}>
            <Text style={styles.cardTitle}>{item.pelicula}</Text>
            {item.imagenUrl && <Image source={{ uri: item.imagenUrl }} style={styles.image} />}
            <Text style={styles.cardDesc}>{item.descripcion}</Text>
            <Text style={styles.cardDate}>Estreno: {item.fecha}</Text>

            {isAdmin && (
              <View style={styles.adminButtons}>
                <TouchableOpacity onPress={() => cargarParaEditar(item)} style={styles.editBtn}>
                  <Text style={styles.editText}>✏</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => eliminarCaricatura(item._id)} style={styles.deleteBtn}>
                  <Text style={styles.deleteText}>🗑</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
      </View>

      {/* MODAL FORM */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.title}>{editID ? "Editar Caricatura" : "Nueva Caricatura"}</Text>

            <TextInput placeholder="Película" style={styles.input} value={pelicula} onChangeText={setPelicula} />
            <TextInput placeholder="Descripción" style={styles.input} value={descripcion} onChangeText={setDescripcion} />

            <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateBtn}>
              <Text style={styles.dateText}>{fecha ? fecha : "Selecciona Fecha"}</Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={fecha ? new Date(fecha) : new Date()}
                mode="date"
                display="calendar"
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            )}

            <TextInput placeholder="URL Imagen" style={styles.input} value={imagenUrl} onChangeText={setImagenUrl} />

            <TouchableOpacity style={styles.btnAdd} onPress={editID ? editarCaricatura : agregarCaricatura}>
              <Text style={styles.btnAddText}>{editID ? "Actualizar" : "Agregar"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.btnAdd, { backgroundColor: "#444" }]} onPress={cerrarModal}>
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
  title: { color: "#E50914", fontSize: 28, fontWeight: "bold", textAlign: "center", marginBottom: 20 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  card: {
    backgroundColor: "#1c1c1c",
    padding: 10,
    marginBottom: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.7,
    shadowRadius: 4,
    elevation: 5,
  },
  cardTitle: { color: "#fff", fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  image: { width: "100%", height: 160, borderRadius: 10, marginBottom: 8 },
  cardDesc: { color: "#ccc", fontSize: 12, marginBottom: 4 },
  cardDate: { color: "#888", fontSize: 10 },
  adminButtons: { flexDirection: "row", justifyContent: "space-between", marginTop: 6, padding: 4, backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 6 },
  editBtn: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: "#FFD700", borderRadius: 6 },
  deleteBtn: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: "#FF4C4C", borderRadius: 6 },
  editText: { color: "#000", fontWeight: "bold" },
  deleteText: { color: "#fff", fontWeight: "bold" },
  btnAdd: { backgroundColor: "#E50914", padding: 12, marginVertical: 10, borderRadius: 8 },
  btnAddText: { textAlign: "center", color: "#fff", fontWeight: "bold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
  modalContainer: { backgroundColor: "#222", borderRadius: 12, padding: 20 },
  input: { backgroundColor: "#fff", marginVertical: 8, padding: 10, borderRadius: 6 },
  dateBtn: { backgroundColor: "#333", padding: 12, borderRadius: 6, marginVertical: 8 },
  dateText: { color: "#fff", textAlign: "center" },
});
