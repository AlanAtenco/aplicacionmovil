import { useState } from "react";
import {
  View,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

const API_URL = "https://novenosis.xyz:3005/api_peliculas/";

export default function Registro({ navigation }) {
  const [form, setForm] = useState({
    nombre: "",
    apellidos: "",
    sexo: "",
    pais: "",
    usuario: "",     // correo
    password: "",    // contraseña
  });

  const handleChange = (campo, valor) => {
    setForm({ ...form, [campo]: valor });
  };

  const registrarUsuario = async () => {
    const { usuario, password } = form;

    // Validaciones
    if (!usuario || !password) {
      return Alert.alert("Error", "Correo y contraseña son obligatorios.");
    }

    if (!usuario.includes("@")) {
      return Alert.alert("Error", "Ingresa un correo válido con '@'.");
    }

    try {
      // SOLO enviamos correo y contraseña (igual que tu API)
      const respuesta = await fetch(`${API_URL}registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario,
          password,
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.msj || "Error desconocido al registrar");
      }

      Alert.alert("Éxito", "Usuario registrado exitosamente");
      navigation.replace("Login");

    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formBox}>
        <Text style={styles.logo}>PIPUFLIX</Text>
        <Text style={styles.title}>Crear cuenta</Text>

        {/* CAMPOS VISUALES */}
        <TextInput
          placeholder="Nombre"
          placeholderTextColor="#8c8c8c"
          style={styles.input}
          value={form.nombre}
          onChangeText={(t) => handleChange("nombre", t)}
        />

        <TextInput
          placeholder="Apellidos"
          placeholderTextColor="#8c8c8c"
          style={styles.input}
          value={form.apellidos}
          onChangeText={(t) => handleChange("apellidos", t)}
        />

        <TextInput
          placeholder="Sexo H o M"
          placeholderTextColor="#8c8c8c"
          style={styles.input}
          value={form.sexo}
          onChangeText={(t) => handleChange("sexo", t)}
        />

        {/* CAMPOS QUE SÍ SE GUARDAN */}
        <TextInput
          placeholder="Correo"
          placeholderTextColor="#8c8c8c"
          style={styles.input}
          keyboardType="email-address"
          value={form.usuario}
          onChangeText={(t) => handleChange("usuario", t)}
        />

        <TextInput
          placeholder="Contraseña"
          placeholderTextColor="#8c8c8c"
          secureTextEntry
          style={styles.input}
          value={form.password}
          onChangeText={(t) => handleChange("password", t)}
        />

        <TouchableOpacity style={styles.button} onPress={registrarUsuario}>
          <Text style={styles.buttonText}>Registrarse</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          ¿Ya tienes cuenta?{" "}
          <Text
            style={styles.link}
            onPress={() => navigation.navigate("Login")}
          >
            Inicia sesión
          </Text>
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    padding: 20,
  },
  formBox: {
    backgroundColor: "rgba(0,0,0,0.75)",
    padding: 25,
    borderRadius: 6,
  },
  logo: {
    color: "#E50914",
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  title: {
    fontSize: 22,
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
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
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
  footerText: {
    color: "#b3b3b3",
    textAlign: "center",
    marginTop: 25,
    fontSize: 14,
  },
  link: {
    color: "#E50914",
    fontWeight: "bold",
  },
});
