import React, { useState , useEffect} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  Keyboard,
  ScrollView,
  Alert,
  StyleSheet,
  Button,
  Image
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import COLORS from '../colors';
import CustomButton from '../components/CustomButton';
import Input from '../components/Input';
import Loader from '../components/Loader';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { auth, db } from '../config/firebaseConfig';
import * as ImagePicker from 'expo-image-picker';
import { collection,doc, setDoc } from "firebase/firestore"; 
import { getStorage, ref, uploadBytesResumable, getDownloadURL  } from "firebase/storage";
import { createUserWithEmailAndPassword } from 'firebase/auth';
import SafeImage from '../components/SafeImage';

const Register = ({navigation,route}) => {
  //get params 
  const params = route.params;
 
  const [image, setImage] = useState(null); 
  const [inputs, setInputs] = React.useState({
    emailid: params?.newemailid? params?.newemailid:'',
    fullname: '',
    password: '',
  });
  
  const [errors, setErrors] = React.useState({});
  const [loading, setLoading] = React.useState(false);
  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

   // console.log(result);

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const ImagePickerField= ()=> {
    return (<View style={{ alignItems: 'center', justifyContent: 'center' }}>
    <CustomButton title={"Select Profile Pic"}  onPress={pickImage} />
    {image && <SafeImage source={{ uri: image }} style={{ width: 75, height: 75,borderRadius:'50%' }} />}
  </View>);
  }
  const createUser = (uid,imagename,url) => {
   console.log(uid,imagename,url);
   setDoc(doc(db,"users",uid),{emailid:inputs.emailid,name:inputs.fullname,profilePic:url}).then((res)=>{ setLoading(false); navigation.navigate('Home'); }).catch((err)=>{setLoading(false);console.log(err)});
    //const usersRef = collection(db, "users");
    // setDoc(doc(db,"users",uid),
    //   {name:inputs.fullname,profilePic:url}
    // ).then((res)=>{alert("created")})
    // .catch((err)=>alert(err));
    // setDoc(doc(usersRef,uid), {
    //   name:inputs.fullname,
    //   emailid:inputs.emailid,
    //   profilePic:url 
    //   }
    // ).then((res) => {
    //   alert("USER CREATED");
    //   setLoading(false);
    // })
    // .catch((err) => {
    //   alert("Error found: ", err);
    //   setLoading(false);
    // });
  } 
  async function uploadImage(uid) {
      try {
        const response = await fetch(image);
        const blobFile = await response.blob();
        const storage = getStorage();
        const d = new Date();
        const storageRef = ref(storage, `${uid}.png`);
        const uploadTask =uploadBytesResumable(storageRef, blobFile);
        // Listen for state changes, errors, and completion of the upload.
        uploadTask.on('state_changed',(snapshot) => {
        },
        (error) => {
        },
        () => {
            // Upload completed successfully, now we can get the download URL
            getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
              createUser(uid,uid+".png",downloadURL);
            });
        });
      } catch (err) {
       console.log(err);
      }
  }
  const createAccount = () => {
    setLoading(true);
    createUserWithEmailAndPassword(auth,inputs.emailid, inputs.password)
      .then(result => {
        if (result) {
          //result.uid
          if(image)
           uploadImage(result.user.uid);
          else
            createUser(result.user.uid,"","");
        }
      })
      .catch(({ message }) => {
        alert(message);
        setLoading(false);
      });
  };

  const validate = () => {
    Keyboard.dismiss();
    let isValid = true;

    if (!inputs.emailid) {
      handleError('Please input email', 'emailid');
      isValid = false;
    } else if (!inputs.emailid.match(/\S+@\S+\.\S+/)) {
      handleError('Please input a valid email', 'email');
      isValid = false;
    }
    if (!inputs.fullname) {
      handleError('Please input fullname', 'fullname');
      isValid = false;
    }
    else if(inputs.fullname.length < 3 || inputs.fullname.length > 25)
    {
      handleError('Please input valid fullname', 'fullname');
      isValid = false;
    }
    if (!inputs.password) {
      handleError('Please input password', 'password');
      isValid = false;
    } else if (inputs.password.length < 5) {
      handleError('Min password length of 5', 'password');
      isValid = false;
    }
    
    if (isValid) {
      createAccount();
    }
  };


  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };
  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
  };
  const BackButton = () => {
    return (<TouchableOpacity style={{borderRadius:'50%',padding:13,borderWidth:0.2}} onPress={navigation.goBack}> 
     <Ionicons  name="arrow-back-outline" size={30} 
 color={COLORS.sand}  />
  </TouchableOpacity>);
  }
  return (
    <SafeAreaView style={{ flex: 1}}>
      <Loader visible={loading} />
      <View style={style.header}>
        <BackButton />
      </View>
      <ScrollView
        contentContainerStyle={{paddingTop: 50, paddingHorizontal: 20,flexDirection:'column',flex:1,justifyContent:"space-between"}}>
        <View>
            <Text style={{color: COLORS.black, fontSize: 28, fontWeight: 'bold',textAlign:'center',color:COLORS.sand,fontFamily: 'Gobold-Bold-Italic',textTransform:'uppercase'}}>
              Create an account
            </Text>
            <Text style={{color: COLORS.grey, fontSize: 12, marginVertical: 10,textAlign:'center',color:COLORS.sand}}>
            Welcome to mega surf app
            </Text>
            <View style={{marginVertical: 20}}>
              <Input
                onChangeText={text => handleOnchange(text, 'emailid')}
                onFocus={() => handleError(null, 'emailid')}
                iconName="mail-outline"
                label="Email"
                value={inputs.emailid}
                placeholder="Enter your email address"
                error={errors.emailid}
              />

              <Input
                onChangeText={text => handleOnchange(text, 'fullname')}
                onFocus={() => handleError(null, 'fullname')}
                iconName="person-outline"
                label="Full Name"
                placeholder="Enter your full name"
                error={errors.fullname}
              />

              <Input
                onChangeText={text => handleOnchange(text, 'password')}
                onFocus={() => handleError(null, 'password')}
                iconName="lock-closed-outline"
                label="Password"
                placeholder="Enter your password"
                error={errors.password}
                password
              />
              <ImagePickerField />
            </View>
        </View>
        <View>
        <Text
            onPress={() => navigation.navigate('Login')}
            style={{
              color: COLORS.black,
              textAlign: 'center',
              fontSize: 12,
              color:COLORS.sand
            }}>
            Already have account? <Text style={{fontWeight: 'bold',fontSize:12,color:COLORS.orange}}>Login</Text>
          </Text>    
        <CustomButton title="Register" onPress={validate} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};


const style = StyleSheet.create({
  header: {
    paddingTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    justifyContent:"space-between"
  }
});

export default Register;