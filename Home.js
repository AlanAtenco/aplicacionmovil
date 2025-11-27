import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Alert,
  Animated,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

// Importa tus imágenes
import avengerImg from "./assets/avenger.jpg";
import venomImg from "./assets/venom.jpg";
import matrixImg from "./assets/matrix.jpg";
import gokuImg from "./assets/goku.jpg";
import blackImg from "./assets/blackpanter.jpg";
import spidermanImg from "./assets/spiderman.jpg";
import capitanImg from "./assets/capitan.jpg";
import deadpoolImg from "./assets/deadpool.jpg";
import hieloImg from "./assets/hielo.jpg";
import leonImg from "./assets/leon.jpg";
import leyendaImg from "./assets/leyenda.jpg";
import tiburonImg from "./assets/tiburon.jpg";

export default function Home({ navigation }) {
  const [menuVisible, setMenuVisible] = useState(false);
  const [usuario, setUsuario] = useState(null);

  // Animación para las tarjetas
  const [scaleAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    validarSesion();
  }, []);

  const validarSesion = async () => {
    const userData = await AsyncStorage.getItem("usuario");
    if (!userData) {
      navigation.replace("Login");
      return;
    }
    setUsuario(JSON.parse(userData));
  };

  const cerrarSesion = async () => {
    await AsyncStorage.removeItem("usuario");
    Alert.alert("Sesión Cerrada", "Vuelve pronto");
    navigation.replace("Login");
  };

  const peliculas = [
    { titulo: "Avengers: Endgame", imagen: avengerImg },
    { titulo: "Venom", imagen: venomImg },
    { titulo: "The Matrix", imagen: matrixImg },
    { titulo: "Broly", imagen: gokuImg },
    { titulo: "Black Panther", imagen: blackImg },
    { titulo: "Spider-Man", imagen: spidermanImg },
    { titulo: "Capitan America", imagen: capitanImg },
    { titulo: "Deadpool", imagen: deadpoolImg },
    { titulo: "Hielo", imagen: hieloImg },
    { titulo: "Rey Leon", imagen: leonImg },
    { titulo: "Soy Leyenda", imagen: leyendaImg },
    { titulo: "Tiburones", imagen: tiburonImg },
  ];

  const onPressInCard = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const onPressOutCard = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.container}>

      {/* ======== MENU LATERAL ========= */}
      {menuVisible && (
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.menuOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.menu}>
                <Text style={styles.menuTitle}>Categorías</Text>

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    navigation.navigate("caricatura");
                  }}
                >
                  <Text style={styles.menuText}>Caricatura</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    navigation.navigate("terror");
                  }}
                >
                  <Text style={styles.menuText}>Terror</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    navigation.navigate("estreno");
                  }}
                >
                  <Text style={styles.menuText}>Estrenos</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    navigation.navigate("usuarios");
                  }}
                >
                  <Text style={styles.menuText}>Usuarios</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={cerrarSesion}
                >
                  <Text style={styles.closeText}>Cerrar sesión</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* ====== HEADER ====== */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>

        <Text style={styles.logo}>PIPUFLIX</Text>
      </View>

      {/* Bienvenida */}
      {usuario && (
        <Text style={styles.welcome}>
          Bienvenido, {usuario.nombre || usuario.rol}
        </Text>
      )}

      {/* GRID DE 3 COLUMNAS */}
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.grid}>
          {peliculas.map((p, i) => (
            <Animated.View
              key={i}
              style={[styles.card, { transform: [{ scale: scaleAnim }] }]}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPressIn={onPressInCard}
                onPressOut={onPressOutCard}
                onPress={() => Alert.alert(p.titulo)}
              >
                <Image source={p.imagen} style={styles.movieImage} />
                <Text style={styles.movieTitle}>{p.titulo}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </ScrollView>

      {/* ======== FOOTER ========= */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © 2025 PIPUFLIX. Todos los derechos reservados.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 20,
    justifyContent: "space-between",
  },
  logo: { color: "#E50914", fontSize: 32, fontWeight: "bold" },
  welcome: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginVertical: 10,
  },
  menuIcon: { color: "#fff", fontSize: 30, padding: 5 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    marginTop: 20,
  },
  card: {
    width: "32%",
    marginBottom: 18,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#111",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
  movieImage: { width: "100%", height: 150, borderRadius: 10 },
  movieTitle: {
    color: "#fff",
    marginTop: 5,
    fontSize: 13,
    textAlign: "center",
    fontWeight: "600",
  },
  menuOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.6)",
    zIndex: 10,
  },
  menu: {
    width: "70%",
    height: "100%",
    backgroundColor: "#111",
    padding: 20,
  },
  menuTitle: { color: "#fff", fontSize: 22, marginBottom: 20 },
  menuItem: { paddingVertical: 12 },
  menuText: { color: "#ddd", fontSize: 18 },
  closeButton: {
    marginTop: 40,
    paddingVertical: 10,
    backgroundColor: "#E50914",
    alignItems: "center",
    borderRadius: 6,
  },
  closeText: { color: "#fff", fontWeight: "bold" },
  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: 50,
    backgroundColor: "rgba(17,17,17,0.9)",
    justifyContent: "center",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#333",
  },
  footerText: { color: "#666", fontSize: 12 },
});
