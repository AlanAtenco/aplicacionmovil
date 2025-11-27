import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";

const API_URL = "https://novenosis.xyz:3005/api_peliculas/";

export default function Login({ navigation }) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");

  const validarCampos = () => {
    if (!usuario.includes("@")) {
      Alert.alert("Error", "Ingresa un correo electrónico válido.");
      return false;
    }
    if (password.trim().length === 0) {
      Alert.alert("Error", "La contraseña es obligatoria.");
      return false;
    }
    return true;
  };

  const iniciarSesion = async () => {
    if (!validarCampos()) return;

    try {
      const respuesta = await fetch(`${API_URL}login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, password })
      });

      const data = await respuesta.json();

      if (!respuesta.ok) throw new Error(data.msj || "Credenciales incorrectas");

      // Guardamos usuario o token
await AsyncStorage.setItem("usuario", JSON.stringify({
  token: data.token,
  rol: data.usuario.rol,
  correo: usuario
}));



      Alert.alert("Éxito", "Sesión iniciada");
      navigation.replace("Home");

    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>PIPUFLIX</Text>

      <View style={styles.form}>
        <TextInput
          placeholder="Correo"
          placeholderTextColor="#8c8c8c"
          style={styles.input}
          value={usuario}
          onChangeText={setUsuario}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          placeholder="Contraseña"
          placeholderTextColor="#8c8c8c"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.button} onPress={iniciarSesion}>
          <Text style={styles.buttonText}>Iniciar Sesión</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Registro")}>
          <Text style={styles.registerText}>
            ¿Nuevo en PipuFlix? <Text style={{ fontWeight: "bold" }}>Regístrate</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    paddingHorizontal: 25,
  },
  logo: {
    color: "#E50914",
    fontSize: 46,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 40,
    letterSpacing: 2,
  },
  form: {
    backgroundColor: "rgba(0,0,0,0.75)",
    padding: 25,
    borderRadius: 6,
  },
  input: {
    backgroundColor: "#333",
    color: "#fff",
    padding: 14,
    borderRadius: 5,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#E50914",
    padding: 14,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
  registerText: {
    color: "#8c8c8c",
    textAlign: "center",
    marginTop: 20,
    fontSize: 14,
  }
});
