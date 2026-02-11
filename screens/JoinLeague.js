import { View, Text, StyleSheet, Keyboard } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomButton from '../components/CustomButton';
import COLORS from '../colors';
import Input from '../components/Input';
import { TouchableOpacity } from 'react-native-gesture-handler';
import Ionicons from '@expo/vector-icons/Ionicons';
import LargeBoldText from '../components/LargeBoldText';
import SmallLightText from '../components/SmallLightText';
import { getLeagueByInviteCode } from '../functions';
import Loader from '../components/Loader';
import TealBackground from '../components/TealBackground';

export default function JoinLeague({ route, navigation }) {
  const [inputs, setInputs] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const handleChange = (text, fieldname) => {
    setInputs({ [fieldname]: text });
  }
  const handleError = (error, fieldname) => {
    setErrors(prevState => ({ ...prevState, [fieldname]: error }));
  };
  const { userLeagues } = route.params;

  const BackButton = () => {
    return (<View style={styles.header}><TouchableOpacity style={{ borderRadius: '50%', padding: 13, borderWidth: 0.2, borderColor: COLORS.sand }} onPress={navigation.goBack}>
      <Ionicons name="arrow-back-outline" size={30}
        color={COLORS.sand} />
    </TouchableOpacity></View>);
  }
  const handleJoinLeague = async () => {
    Keyboard.dismiss();
    let isValid = true;
    if (!inputs.code || inputs.code.length != 5) {
      handleError('Please enter valid league code', 'code');
      isValid = false;
      return;
    }
    let alreadyAMember = false;
    for (const league of userLeagues) {
      if (league.code === inputs.code) {
        isValid = false;
        handleError('You are already a member', 'code');
        alreadyAMember = true;
        return;
      }
    }

    if (!alreadyAMember) {
      setLoading(true);
      let selectedLeague = await getLeagueByInviteCode(inputs.code);
      if (selectedLeague.leagueId) {
        setLoading(false);
        console.log('came here');
        navigation.navigate('NotJoinedLeagueDetail', { selectedLeague });
      }
      else {
        setLoading(false);
        isValid = false;
        handleError('No leagues are associated with this code, please check your invite code', 'code');
      }
    }
  }
  const NextButton = () => (
    <View style={{ flex: 1, marginHorizontal: 20, flexDirection: "column", justifyContent: 'flex-end' }}>
      <CustomButton iconsize={20} iconcolor="#FF7448" iconposition="right" title={"Next"} onPress={handleJoinLeague} />
    </View>);

  return (
    <SafeAreaView style={{ flex: 1, paddingHorizontal: 10 }}>
      <TealBackground>
        <Loader visible={loading} />
        <BackButton />
        <View style={{ flex: 3 }}>
          <View style={{ justifyContent: 'center', height: "100%" }}>
            <View>
              <View style={{ paddingHorizontal: 10 }}>
                <LargeBoldText text={"Join an existing League"} />
                <SmallLightText text="Enter league code" style={{ textAlign: 'center', marginTop: 20, color: COLORS.sand }} />
              </View>
              <View style={{ padding: 20 }}>
                <Input
                  onChangeText={(text) => handleChange(text, 'code')}
                  onFocus={() => handleError(null, 'code')}
                  placeholder="enter code"
                  error={errors.code}
                />
              </View>
            </View>
          </View>
        </View>
        <NextButton />
      </TealBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    justifyContent: "space-between"
  }
});