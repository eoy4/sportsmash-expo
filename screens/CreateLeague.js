import { View, Text, SafeAreaView, TouchableOpacity, StyleSheet, Keyboard, Image } from 'react-native'
import React, { useState } from 'react'
import COLORS from '../colors'
import Ionicons from '@expo/vector-icons/Ionicons';
import CustomButton from '../components/CustomButton';
import Input from '../components/Input';
import LargeBoldText from '../components/LargeBoldText';
import * as ImagePicker from 'expo-image-picker';
import { auth } from '../config/firebaseConfig';
import { createDocument, generateInviteCode, getSportId, getLeaguesWithName, getUserLeagues } from '../functions';
import Loader from '../components/Loader';
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from 'firebase/storage';
import { GlobalContext } from '../data/GlobalContext';
import TealBackground from '../components/TealBackground';

export default function CreateLeague({ navigation }) {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [inputs, setInputs] = useState({});
  const [errors, setErrors] = useState({});
  const { globals, updateGlobals } = React.useContext(GlobalContext);

  const handleChange = (text, fieldname) => {
    setInputs((prevstate) => ({ ...prevstate, [fieldname]: text }));
  }
  const handleError = (error, fieldname) => {
    setErrors(prevState => ({ ...prevState, [fieldname]: error }));
  };
  const BackButton = () => {
    return (<TouchableOpacity style={{ borderRadius: '50%', padding: 13, borderWidth: 0.2, borderColor: COLORS.sand }} onPress={navigation.goBack}>
      <Ionicons name="arrow-back-outline" size={30}
        color={COLORS.sand} />
    </TouchableOpacity>);
  }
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
  // const ImagePickerField= ()=> {
  //   return (<View style={{ alignItems: 'center', justifyContent: 'center' }}>
  //   <CustomButton title={"Select Profile Pic"}  onPress={pickImage} />
  //   {image && <Image source={{ uri: image }} style={{ width: 75, height: 75,borderRadius:'50%' }} />}
  // </View>);
  // }
  async function uploadImage() {
    try {
      const response = await fetch(image);
      const blobFile = await response.blob();
      const storage = getStorage();
      const d = new Date();
      const storageRef = ref(storage, `league${d.getTime()}.png`);
      const uploadTask = uploadBytesResumable(storageRef, blobFile);
      // Listen for state changes, errors, and completion of the upload.
      uploadTask.on('state_changed', (snapshot) => {
      },
        (error) => {
          console.log(JSON.stringify(error));
        },
        () => {
          // Upload completed successfully, now we can get the download URL
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            leagueCreationHandler(downloadURL);
          });
        });
    } catch (err) {
      console.log(err);
    }
  }

  const leagueCreationHandler = async (leaguepicurl = "") => {
    //get the sport id for surf 
    let surfSportId = await getSportId('Surf');
    //create a random invite code 
    const inviteCode = generateInviteCode();
    //create the league in leagues
    const leagueres = await createDocument('leagues', { name: inputs.name, commissoner: auth.currentUser.uid, sport: surfSportId, code: inviteCode, leaguePicture: leaguepicurl, registrationStatus: 'open' });
    //create the leaguemanager in the leaguemanager
    await createDocument('leaguemanager', { user: auth.currentUser.uid, league: leagueres.id });
    const userLeagues = await getUserLeagues(auth.currentUser.uid);            //update global context 
    updateGlobals({ ...globals, userLeagues });
    setLoading(false);
    //navigate to invite to league screen.
    navigation.navigate('InviteToLeague', { leagueId: leagueres.id, leagueName: inputs.name, inviteCode });
  }
  const handleCreate = async () => {
    setLoading(true);
    Keyboard.dismiss();
    let isValid = true;
    if (!inputs.name) {
      handleError('Please enter valid league name', 'name');
      isValid = false;
      setLoading(false);
      return;
    }
    if (!isValid) return;
    const samenameLeagues = await getLeaguesWithName(inputs.name);
    //check whether any leagues exist with same name
    if (samenameLeagues.length) {
      handleError('League name already taken', 'name');
      return;
    }
    //check if image uploaded.
    if (image)
      uploadImage();
    else
      await leagueCreationHandler();
  }

  return (
    <SafeAreaView style={{ flex: 1, paddingHorizontal: 20 }}>
      <TealBackground>
        <Loader visible={loading} />
        <View style={styles.header}>
          <BackButton />
        </View>
        <View style={{ flex: 3 }}>
          <View style={{ justifyContent: 'center', height: "100%" }}>
            <View>
              <LargeBoldText text="Create New League" />
              <Text style={{ fontSize: 12, color: COLORS.sand, textAlign: 'center', marginTop: 16 }}>Start by giving your league a name</Text>
              <View style={{ padding: 20 }}>
                <Input
                  onChangeText={text => handleChange(text, 'name')}
                  onFocus={() => handleError(null, 'name')}
                  placeholder="League name"
                  error={errors.name}
                />
                {/* <Text style={{paddingTop:40,fontSize:18,color:COLORS.sand}}>League Logo</Text> */}
                <View style={{ flexDirection: 'row', alignItems: "center", justifyContent: 'space-between' }}>
                  {/* {image ? <Image source={{ uri: image }} style={{ flex:1,width: 75, height: 75,borderRadius:'50%' }} />: <View style={{backgroundColor:'#D9D9D9',borderRadius:'50%',width:75,height:75}}></View>}
                      <CustomButton title={"Upload Image"}  backgroundcolor={COLORS.darkred}  onPress={pickImage} style={{width:'75%'}}/> */}
                </View>
              </View>
            </View>
          </View>
        </View>
        <View style={{ flex: 1, margin: 20, flexDirection: "column", justifyContent: 'flex-end' }}>
          <CustomButton backgroundcolor={COLORS.red} title={"Next"} onPress={handleCreate} />
        </View>
      </TealBackground>
    </SafeAreaView>
  )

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