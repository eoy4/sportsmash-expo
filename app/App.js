import { StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Home from '../screens/Home';
import Login from '../screens/Login';
import Register from '../screens/Register';
import ForgotPassword from '../screens/ForgotPassword';
import OTP from '../screens/OTP';
import JoinLeague from '../screens/JoinLeague';
import CreateLeague from '../screens/CreateLeague';
import InviteToLeague from '../screens/InviteToLeague';
import LeagueCreationSuccessful from '../screens/LeagueCreationSuccessful';
import NotJoinedLeagueDetail from '../screens/NotJoinedLeagueDetail';
import JoinExistingLeague from '../screens/JoinExistingleague';
import AtheleteSelection from '../screens/AtheleteSelection';
import { GlobalContext } from "../data/GlobalContext";
import { useState } from 'react';
import { LogBox } from 'react-native';
import AthleteDetail from '../screens/AthleteDetail';
import TealBackground from '../components/TealBackground';
import { useFonts } from 'expo-font';
import ManagerDetail from '../screens/ManagerDetail';
import UserScores from '../screens/UserScores';
import NewLeagueDetail from '../screens/NewLeagueDetail';

export default function App() {
  const Stack = createStackNavigator();
  const [globals, updateGlobals] = useState({ userLeagues: [] });
  console.reportErrorsAsExceptions = false;
  const [fontsLoaded] = useFonts({
    'Gobold-Bold-Italic': require('../fonts/Gobold-Bold-Italic.otf'),
    'CuteFont-Regular': require('../fonts/CuteFont-Regular.ttf'),
  });



  if (!fontsLoaded) {
    return null;
  }

  LogBox.ignoreAllLogs();

  const mainTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: 'transparent'
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    }
  });
  

  return (
    <GlobalContext.Provider value={{ globals, updateGlobals }}>
      <TealBackground >
        <NavigationContainer theme={mainTheme}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />
            <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
            <Stack.Screen name="OTP" component={OTP} />
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="JoinLeague" component={JoinLeague} />
            <Stack.Screen name="CreateLeague" component={CreateLeague} />
            <Stack.Screen name="InviteToLeague" component={InviteToLeague} />
            <Stack.Screen name="LeagueCreationSuccessful" component={LeagueCreationSuccessful} />
            <Stack.Screen name="LeagueDetail" component={NewLeagueDetail} />
            <Stack.Screen name="NotJoinedLeagueDetail" component={NotJoinedLeagueDetail} />
            <Stack.Screen name="JoinExistingLeague" component={JoinExistingLeague} />
            <Stack.Screen name="AtheleteSelection" component={AtheleteSelection} />
            <Stack.Screen name="AthleteDetail" component={AthleteDetail} />
            <Stack.Screen name="ManagerDetail" component={ManagerDetail} />
            <Stack.Screen name="UserScores" component={UserScores} />
          </Stack.Navigator>
        </NavigationContainer>
      </TealBackground>
    </GlobalContext.Provider>
  );

}