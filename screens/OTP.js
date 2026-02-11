import React, {Component} from 'react';
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  SafeAreaView,
  TouchableOpacity
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import OTPInputView from '@twotalltotems/react-native-otp-input';
import COLORS from '../colors';
import CustomButton from '../components/CustomButton';

export default function OTP ({navigation}) {
  const resendOTP = () => {};
    const BackButton = () => {
      return (<TouchableOpacity style={{borderRadius:'50%',padding:13,borderWidth:0.2}} onPress={navigation.goBack}> 
           <Ionicons  name="arrow-back-outline" size={30} 
 color={COLORS.sand}  />
      </TouchableOpacity>);
    }
    return (
    <SafeAreaView style={{ flex: 1}}>
         <View style={styles.header}>
         <BackButton />
        </View>
      <View style={styles.mainCon}>
          <View style={styles.container}>
            <View style={styles.loginLblCon}>
              <Text style={styles.loginLbl}>Enter OTP</Text>
            </View>
            <View style={styles.forgotDes}>
              <Text style={styles.forgotDesLbl}>
                An 4 digit code has been sent to
              </Text>
              <Text style={styles.forgotDesLbl}>test@gmail.com</Text>
            </View>
            <View style={styles.formCon}>
              <OTPInputView
                pinCount={4}
                autoFocusOnLoad
                style={{width: '80%', height: 10}}
                codeInputFieldStyle={{color: '#000'}}
                onCodeFilled={code =>
                  navigation.navigate('ResetPasswordScreen')
                }
              />
            </View>
          </View>
          <View>
           <CustomButton title="Resend OTP" onPress={()=>{}}/>
          </View>
      </View>
    </SafeAreaView>
    );
}

const styles = StyleSheet.create({
  mainCon: {
    flex: 1,
    paddingTop:50,
    marginHorizontal:20,
    flexDirection:"column",
    justifyContent:"space-between"
  },
  loginIcon: {
    alignSelf: 'center',
  },
  formCon: {
    alignItems: 'center',
  },
  container: {
    paddingHorizontal: 20,
    marginTop: 50,
  },
  loginLblCon: {
    position: 'relative',
    bottom: 40,
  },
  loginLbl: {
    color: '#000',
    fontSize: 28,
    fontWeight:"bold",
    textAlign:'center'
  },
  forgotDes: {
    position: 'relative',
    bottom: 35,
  },
  forgotDesLbl: {
    color: '#908e8c',
    textAlign:"center",
  },
  registerLbl: {color: '#0057ff',},
  header: {
    paddingTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    justifyContent:"space-between"
  }
});