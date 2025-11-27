import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Login from './Login';
import Registro from './Registro';
import Home from './Home';
import Caricatura from './caricatura';
import Estreno from './estreno';
import Terror from './terror';
import Usuarios from './usuarios';


const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={Login} options={{ title: 'Iniciar Sesión' }} />
          <Stack.Screen name="Home" component={Home} options={{ title: 'Inicio' }} />
          <Stack.Screen name="Registro" component={Registro} options={{ title: 'Registro' }} />
          <Stack.Screen name="caricatura" component={Caricatura} options={{ title: 'Caricatura' }} />
          <Stack.Screen name="estreno" component={Estreno} options={{ title: 'Estreno' }} />
          <Stack.Screen name="terror" component={Terror} options={{ title: 'Terror' }} />
          <Stack.Screen name="usuarios" component={Usuarios} options={{ title: 'Usuarios' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
