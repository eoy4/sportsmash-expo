import React, {Component} from 'react';
import {
  Text,
  View,
  StyleSheet,
  Keyboard,
  SafeAreaView,
  TouchableOpacity
} from 'react-native';
import {auth} from '../config/firebaseConfig';
import Ionicons from '@expo/vector-icons/Ionicons';
import COLORS from '../colors';
import CustomButton from '../components/CustomButton';
import Input from '../components/Input';
import {sendPasswordResetEmail} from 'firebase/auth';

const ForgotPassword = ({props,navigation}) => {
  const [inputs, setInputs] = React.useState({
    emailid: '',
  });
  const [errors, setErrors] = React.useState({});
 
  const BackButton = () => {
    return (<TouchableOpacity style={{borderRadius:'50%',padding:13,borderWidth:0.2}} onPress={navigation.goBack}> 
     <Ionicons  name="arrow-back-outline" size={30} 
 color={COLORS.sand}  />
  </TouchableOpacity>);
  }
  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };
  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
  };
  const forgotPassword = ()=> {

      sendPasswordResetEmail(auth,inputs.emailid).then(() => {
        alert('Password reset email sent!');
        navigation.navigate('Login');
      }).catch((error) => {
        console.log(error);
      });;
      
  }

  const validate = () => {
    Keyboard.dismiss();
    let isValid = true;

    if (!inputs.emailid) {
      handleError('Please input email', 'emailid');
      isValid = false;
    } else if (!inputs.emailid.match(/\S+@\S+\.\S+/)) {
      handleError('Please input a valid email', 'emailid');
      isValid = false;
    }
    if (isValid) {
      forgotPassword();
    }
  };

   return (
    <SafeAreaView style={{ flex: 1}}>
      <View style={styles.header}>
        <BackButton />
      </View>
      <View behavior="position" style={styles.mainCon}>
        <View>
            <View style={styles.loginLblCon}>
              <Text style={styles.loginLbl}>Forgot Password?</Text>
            </View>
            <View style={styles.forgotDes}>
              <Text style={styles.forgotDesLbl}>
                We will send reset email to below emailid
              </Text>
            </View>
            <View style={styles.formCon}>
              <Input
                onChangeText={text => handleOnchange(text,'emailid')}
                onFocus={() => handleError(null, 'emailid')}
                iconName="mail-outline"
                label="Email"
                placeholder="Enter your email address"
                error={errors.emailid}
              />
             
            </View>
        </View>
        <View>
        <CustomButton title="Submit" onPress={validate} />
        </View>
      </View>
    </SafeAreaView>
    );
}

export default ForgotPassword;

const styles = StyleSheet.create({
  mainCon: {
    paddingTop:100,
    paddingHorizontal: 20,
    flex: 1,
    flexDirection:"column",
    justifyContent:'space-between'
  },
  loginIcon: {
    alignSelf: 'center',
  },
  formCon: {
    flexDirection: 'column',
    justifyContent: 'space-around',
  },
  loginLblCon: {
    position: 'relative',
    bottom: 40,
  },
  loginLbl: {
    color: '#000',
    fontSize: 28,
    fontWeight:'bold',
    textAlign:'center',
    color:COLORS.sand,
    fontFamily: 'Gobold-Bold-Italic',
  },
  at: {
    alignSelf: 'center',
    width: '10%',
  },

  textBoxCon: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  textCon: {
    width: '90%',
  },

  textInput: {
    borderBottomColor: '#aaa',
    borderWidth: 1,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    color: '#000',
    fontSize: 12,
    height: 40,
  },

  LoginBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },
  loginBtnLbl: {
    textAlign: 'center',
    fontSize: 12,
    paddingVertical: 16,
  },

  forgotDes: {
    position: 'relative',
    bottom: 35,
  },
  forgotDesLbl: {
    fontSize:12,
    textAlign:'center',
    color:COLORS.sand,
    marginVertical: 10
  },
  header: {
    paddingTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    justifyContent:"space-between"
  }
});