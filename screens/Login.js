import React, { useEffect } from 'react';
import { View, Text, SafeAreaView, Keyboard, Alert, StyleSheet, Button } from 'react-native';
import COLORS from '../colors';
import Input from '../components/Input';
import Loader from '../components/Loader';
import CustomButton from '../components/CustomButton';
import { auth, db } from '../config/firebaseConfig';
import { createUserWithEmailAndPassword, getAuth, onAuthStateChanged, setPersistence, signInWithEmailAndPassword,  } from 'firebase/auth';
import Pressable from 'react-native/Libraries/Components/Pressable/Pressable';
import { collection, deleteDoc, doc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { createDocument, generateInviteCode, updateDocument, updateUserTopFivePick } from '../functions';
import { getDownloadURL, getStorage, ref } from 'firebase/storage';
import * as Updates from 'expo-updates';
import TealBackground from '../components/TealBackground';
import { reactNativeLocalPersistence } from 'firebase/auth/react-native';

const Login = ({ navigation }) => {
  async function onFetchUpdateAsync() {
    try {
      setLoading(true);
      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
        setLoading(false);
        console.log('New App update available, please wait....');
      }
    } catch (error) {
      setLoading(false);
      // You can also add an alert() to see the error message in case of an error when fetching updates.
      console.log(`Error fetching latest Expo update: ${error}`);
    }
  }
  //const [inputs, setInputs] = React.useState({email: 'sudhirsuri43@gmail.com', password: 'qwerty'});
  const [inputs, setInputs] = React.useState({ email: '', password: '' });
  const [errors, setErrors] = React.useState({});
  const [loading, setLoading] = React.useState(false);
  const [askToRegister, setAskToRegister] = React.useState(false);

  useEffect(() => {
    onFetchUpdateAsync();
  }, []);

  useEffect(() => {
    onAuthStateChanged(auth, (user) => {
      console.log(user);
      if (user) {
        navigation.navigate('Home');
      }
    });
  }, []);

  const signIn = () => {
    setLoading(true);
    // const auth = getAuth();
    signInWithEmailAndPassword(auth, inputs.email, inputs.password)
      .then(result => {
        console.log(result)
        if (result) {
          setLoading(false);
          navigation.navigate('Home');
        }
      })
      .catch((error) => {
        setLoading(false);

        switch (error.code) {
          case 'auth/invalid-email':
            handleError('Please enter a valid email address', 'email');
            break;
          case 'auth/wrong-password':
            handleError('Please enter a valid password', 'password');
            break;
          case 'auth/user-not-found':
            setAskToRegister(true);
            break;
        }
      });
  };

  const validate = async () => {
    //navigation.navigate('ManagerDetail');
    //remove previous errors 
    setErrors({});
    setAskToRegister(false);
    Keyboard.dismiss();
    let isValid = true;
    if (!inputs.email) {
      handleError('Please input email', 'email');
      isValid = false;
    }
    if (!inputs.password) {
      handleError('Please input password', 'password');
      isValid = false;
    }
    if (isValid) {
      signIn();
    }
  };

  loadCountries = async () => {
    //load countries from assets/countries.json 
    const countries = require('../assets/countries.json');
    for (let i = 0; i < countries.length; i++) {
      let country = countries[i];
      let res = await createDocument('countries', { ...country });
    }
  }
  updateCountries = async () => {
    //get all countries from firebase
    const q = query(collection(db, "countries"));
    setLoading(true);
    let resp = await getDocs(q);
    let countries = resp.docs;
    for (let i = 0; i < countries.length; i++) {
      //get the country image from assets/countries folder by tricode 
      let country = countries[i];
      let tricode = country.data().tricode;
      //upload the image to firebase storage
      const storage = getStorage();
      try {
        let storageRef = ref(storage, 'flags/' + tricode + '.png');
        getDownloadURL(storageRef).then((downloadURL) => {
          //if download url exists update the country flag
          if (downloadURL) {
            updateDocument('countries', countries[i].id, { flag: downloadURL }).then(res => {

              //setStopRegistrationModalVisible(false);
            }).catch(err => {
              alert(err);
              setLoading(false);
            });
          }
        });
      }
      catch (err) {
        //console.log(err);
        setLoading(false);
      }
    }
  }
  updateAthleteProfilePics = async () => {
    //get all athletes from firebase 
    const q = query(collection(db, "athletes"));
    setLoading(true);

    let resp = await getDocs(q);
    let athletes = resp.docs;
    for (let i = 0; i < athletes.length; i++) {
      //get the athlete image from assets/athletes folder by tricode 
      let athlete = athletes[i].data();
      let tricode = athlete.tricode;

      //upload the image to firebase storage
      const storage = getStorage();
      try {
        let storageRef = ref(storage, 'athletes/' + tricode + '.png');
        getDownloadURL(storageRef).then((downloadURL) => {
          //if download url exists update the athlete profile pic
          if (downloadURL) {
            updateDocument('athletes', athletes[i].id, { profilePic: downloadURL }).then(res => {
              setLoading(false);

              //setStopRegistrationModalVisible(false);
            }).catch(err => {
              alert(err);
              setLoading(false);
            });
          }

        });

      }
      catch (err) {
        //console.log(err);
      }
    }
  }
  loadSurfers = async () => {
    //load surfers from assets/surfers.json 
    const surfers = require('../assets/surfers.json');

    //get all athletes from firebase 
    const q = query(collection(db, "athletes"));

    let resp = await getDocs(q);
    let j = 0;
    let athletes = resp.docs.map(doc => doc.data());
    //loop through all athletes and check if they are in the surfers.json file
    for (let i = 0; i < surfers.length; i++) {
      let surfer = surfers[i];
      let name = surfer.firstName;
      surfer.firstName = name.split(' ')[0];
      surfer.lastName = name.split(' ')[1];
      let athlete = athletes.find(athlete => athlete.firstName === surfer.firstName && athlete.lastName === surfer.lastName);
      if (athlete) {

      }
      else {
        //if suns and pipe property exists don't add 
        let athleteres = null;
        if (!surfer.Suns && !surfer.Pipe && surfer.lastName) {
          athleteres = await createDocument('athletes', { ...surfer });
          i++;
        }
        else {
          console.log(surfer.firstName + 'not added');
          j++;
        }
      }
    }
    console.log(j + ' athletes not added');
  }
  loadEvents = async () => {
    //load events from assets/events.json 
    const events = require('../assets/events.json');
    for (let i = 0; i < events.length; i++) {
      let event = events[i];
      let res = await createDocument('events', { ...event });
    }
  }
  const batchRegisterUsers = async () => {
    const users = require('../assets/users.json');
    for (let i = 0; i < users.length; i++) {
      let user = users[i];
      //create random password of 8 characters
      let password = Math.random().toString(36).slice(-8);
      let name = user.firstname + ' ' + user.lastname;
      const result = await createUserWithEmailAndPassword(auth, user.emailid, password);
      if (result.user) {
        let uid = result.user.uid;
        let res = await setDoc(doc(db, "users", uid), { emailid: user.emailid, name });
        if (res) {
          console.log(user.emailid + ' registered successfully');
        }
      }
    }
  }
  const loadLeagues = async () => {
    //get leagues from leagues.json 
    const leagues = require('../assets/leagues.json');
    for (let i = 0; i < leagues.length; i++) {
      let { league, firstname, lastname } = leagues[i];
      const q = query(collection(db, "leagues"), where("name", "==", league));
      let resp = await getDocs(q);
      if (resp.docs.length) {
        //get the user id from users based on name where name is contactenation of firstname and lastname
        let name = firstname + ' ' + lastname;
        const q1 = query(collection(db, "users"), where("name", "==", name));
        let userresp = await getDocs(q1);
        if (userresp.docs.length) {
          let userid = userresp.docs[0].id;
          //create the leaguemanager in the leaguemanager
          let leaguemanageres = await createDocument('leaguemanager', { user: userid, league: resp.docs[0].id });
          if (leaguemanageres) {
            console.log(`${name} joined league ${league}`);
          }
        }
      }
      else {

        //if league doesn't exist.
        let surfSportId = 'K7RtoXjIqrvZBlVnmZXC';
        //create a random invite code 
        const inviteCode = generateInviteCode();
        //create lague 
        const leagueres = await createDocument('leagues', { name: league, commissoner: '0UBRuXvZrcQAGddWrSE7ISA4Z0F2', sport: surfSportId, code: inviteCode, registrationStatus: 'open' });
        // //create the leaguemanager in the leaguemanager
        // await createDocument('leaguemanager',{user:auth.currentUser.uid,league:leagueres.id});
      }
      if (i == 2)
        break;
    }

  }
  async function getUserIdFromName(name) {
    const q1 = query(collection(db, "users"), where("name", "==", name));
    let userresp = await getDocs(q1);
    if (userresp.docs.length) {
      return userresp.docs[0].id;
    }
    return null;
  }
  const isPickAlreadyExist = async (userid, leagueid, surferId, pickGender, box, collectionname, eventId = null) => {
    let q = null;
    if (collectionname === 'topfivepicks')
      q = query(collection(db, collectionname), where("leagueId", "==", leagueid), where("userid", "==", userid), where("surferId", "==", surferId), where("pickGender", "==", pickGender), where("box", "==", box));
    else
      q = query(collection(db, collectionname), where("leagueId", "==", leagueid), where("userid", "==", userid), where("surferId", "==", surferId), where("pickGender", "==", pickGender), where("box", "==", box), where("eventId", "==", eventId));
    let resp = await getDocs(q);
    if (resp.docs.length)
      return true;
    return false;
  }
  const replaceAllLeaguePicks = async () => {
    //replace the field leagueId 0UBRuXvZrcQAGddWrSE7ISA4Z0F2 with qHQYDmiTXdNhFPS0FEXg
    const q = query(collection(db, "topfivepicks"), where("leagueId", "==", '0UBRuXvZrcQAGddWrSE7ISA4Z0F2'));
    let resp = await getDocs(q);
    // let count = 0;
    // for(let i =0;i<resp.docs.length;i++)
    // {
    //   let doc = resp.docs[i];
    //   let res = await updateDocument("topfivepicks", doc.id,{leagueId:'qHQYDmiTXdNhFPS0FEXg'});
    //   if(res)
    //   {
    //     //console.log('updated');
    //     count++;
    //   }
    // }
    console.log(resp.docs.length + ' updated');
  }
  const deletePick = async (leagueid, userid) => {

    const q = query(collection(db, "picks"), where("leagueId", "==", leagueid), where("userid", "==", userid));
    let resp = await getDocs(q);
    for (let i = 0; i < resp.docs.length; i++) {

      let res = await deleteDoc(doc(db, "picks", resp.docs[i].id));
      if (res) {
        console.log(`deleted ${leagueid} ${userid}`);
      }
    }
  }


  const loadPicks = async () => {
    const leagues = [
      // {
      //   league:'Developers League',
      //   leagueid:'q92bKcQa6CjklFyXGoFU'
      // },
      // {
      //   league:'It Was Better Yesterday',
      //   leagueid:'GHsl5OOhlTNR6mL2VhTO'
      // },
      // {
      //   league: 'Friends and Family League',
      //   leagueid: 'qHQYDmiTXdNhFPS0FEXg'
      // }
    ];
    // const leagues=[
    //   {
    //     league:'Developers League',
    //     leagueid:'q92bKcQa6CjklFyXGoFU'
    //   }
    // ];
    const picks = require('../assets/salv_picks.json');
    let count = 0, unnessarycount = 0;
    for (let i = 0; i < picks.length; i++) {
      if (picks[i].pick.trim() === '')
        continue;
      let pick = picks[i];

      let pickGender = pick.picktype.split('')[0] === 'W' ? 'F' : 'M';
      let box = pick.picktype.split('')[1];
      //get the surfer id from the athletes collection based on firstname and lastname
      const q = query(collection(db, "athletes"), where("firstName", "==", pick.pick.split(' ')[0]), where("lastName", "==", pick.pick.split(' ')[1]));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.docs.length) {
        let surferId = querySnapshot.docs[0].id;
        const userid = await getUserIdFromName(pick.firstname + " " + pick.lastname);
        if (userid) {
          let isuserbelongs = await isUserBelongsToLeague(userid, leagues[0].leagueid);
          if (!isuserbelongs) {
            unnessarycount++;
            await deletePick(leagues[0].leagueid, userid);
            console.log(pick.firstname + " " + pick.lastname + ' not belongs to ' + leagues[0].league + ' league');
            continue;
          }
          if (pick.event.includes('Top 5')) {
            // let resptwo = isPickAlreadyExist(userid,leagues[0].leagueid,surferId,pickGender,box,'topfivepicks',null)
            // if(!resptwo)
            // {
            //     //create a document in picks collection
            //     const pickobj = {
            //       userid,leagueId:leagues[0].leagueid,surferId,pickGender,box
            //     }
            //     const docRes = await createDocument('topfivepicks',pickobj);
            //     if(docRes)
            //     {
            //       console.log(count+'pick added');
            //       count++;
            //     }
            //     //console.log(pick.firstname+" "+pick.lastname+' not picked '+pick.pick+' in '+pick.event);
            // }
            // else
            // {
            //   console.log(pick.firstname+" "+pick.lastname+' already picked '+pick.pick+' in '+pick.event);
            // }
          }
          else {

            let eventshortcode = pick.event.split(' - ')[1].trim();
            //get the event id from eventshort code 
            const q1 = query(collection(db, "events"), where("shortCode", "==", eventshortcode));
            const querySnapshot1 = await getDocs(q1);
            if (querySnapshot1.docs.length) {


              let eventId = querySnapshot1.docs[0].id;
              let resptwo = await isPickAlreadyExist(userid, leagues[0].leagueid, surferId, pickGender, box, 'picks', eventId)
              if (!resptwo) {
                //create a document in picks collection
                const pickobj = {
                  userid, eventId, leagueId: leagues[0].leagueid, surferId, pickGender, box
                }
                const docRes = await createDocument('picks', pickobj);
                if (docRes) {
                  count++;
                  console.log(pick.firstname + " " + pick.lastname + ' has picked ' + pick.pick + ' in ' + pick.event + '(' + eventId + ')');
                }
                console.log(pick.firstname + " " + pick.lastname + ' not picked ' + pick.pick + ' in ' + pick.event);
              }
              else {
                console.log(pick.firstname + " " + pick.lastname + ' already picked ' + pick.pick + ' in ' + pick.event);
              }
            }
          }
        }
        else {
          console.log(pick.firstname + " " + pick.lastname + ' not found in users');
        }
      }

    }
    console.log(count + ' picks were added');
  }
  const isUserBelongsToLeague = async (userid, leagueid) => {
    const q = query(collection(db, "leaguemanager"), where("user", "==", userid), where("league", "==", leagueid));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.docs.length)
      return true;
    return false;
  }
  const validatePicks = async () => {
    const leagues = [
      // {
      //   league:'Developers League',
      //   leagueid:'q92bKcQa6CjklFyXGoFU'
      // },
      // {
      //   league:'It Was Better Yesterday',
      //   leagueid:'GHsl5OOhlTNR6mL2VhTO'
      // },
      // {
      //   league: 'Friends and Family League',
      //   leagueid: 'qHQYDmiTXdNhFPS0FEXg'
      // }
    ];
    const picks = require('../assets/salv_picks.json');

    for (let i = 0; i < picks.length; i++) {
      if (picks[i].pick.trim() === '')
        continue;
      let pick = picks[i];
      let pickGender = pick.picktype.split('')[0] === 'W' ? 'F' : 'M';
      let box = pick.picktype.split('')[1];

      const [firstName, lastName, lastExtraName] = pick.pick.split(' ').map((str) => str.trim());

      //get the surfer id from the athletes collection based on firstname and lastname
      let q = query(collection(db, "athletes"), where("firstName", "==", firstName), where("lastName", "==", lastName));
      let querySnapshot = await getDocs(q);

      if (querySnapshot.docs.length == 1) {
        let surferId = querySnapshot.docs[0].id;
        const userid = await getUserIdFromName(pick.firstname + " " + pick.lastname);
        if (userid) {
          let isuserbelongs = await isUserBelongsToLeague(userid, leagues[0].leagueid);
          if (!isuserbelongs) {
            continue;
          }
          if (pick.event.includes('Top 5')) {
            let resptwo = isPickAlreadyExist(userid, leagues[0].leagueid, surferId, pickGender, box, 'topfivepicks', null)
            if (!resptwo)
              console.log(pick.firstname + " " + pick.lastname + ' not picked ' + pick.pick + ' in ' + pick.event);
          }
          else {
            let eventshortcode = pick.event.split(' - ')[1].trim();
            //get the event id from eventshort code 
            const q1 = query(collection(db, "events"), where("shortCode", "==", eventshortcode));
            const querySnapshot1 = await getDocs(q1);
            if (querySnapshot1.docs.length) {
              let eventId = querySnapshot1.docs[0].id;
              let resptwo = await isPickAlreadyExist(userid, leagues[0].leagueid, surferId, pickGender, box, 'picks', eventId)
              if (!resptwo)
                console.log(pick.firstname + " " + pick.lastname + ' not picked ' + pick.pick + ' in ' + pick.event + '(' + eventId + ')');
            }
          }
        }
        else
          console.log(pick.firstname + " " + pick.lastname + ' not found in users');
      }
      else
        console.log(firstName + " " + lastName + ' athlete not found in athletes');
    }
  }
  const updateFemalePicks = async () => {
    let arr = ['picks', 'topfivepicks'];

    //get all the picks and which ever has pickGender as W change it to F
    const q = query(collection(db, arr[1]), where("pickGender", "==", 'W'));
    const querySnapshot = await getDocs(q);
    let count = 0;
    if (querySnapshot.docs.length) {
      for (let i = 0; i < querySnapshot.docs.length; i++) {
        let doc = querySnapshot.docs[i];
        await updateDocument(arr[1], doc.id, { pickGender: 'F' });
        count++;
        console.log(count + 'updated');
      }
    }
    console.log('total' + count + 'updated in' + arr[1]);


  }
  const updateCommissionerForthreeleagues = async () => {
    const leagues = [
      {
        league: 'Developers League',
        leagueid: 'q92bKcQa6CjklFyXGoFU'
      },
      {
        league: 'It Was Better Yesterday',
        leagueid: 'GHsl5OOhlTNR6mL2VhTO'
      },
      {
        league: 'Friends and Family League',
        leagueid: 'qHQYDmiTXdNhFPS0FEXg'
      }
    ];
    for (let i = 0; i < leagues.length; i++) {
      const q = query(collection(db, "leagues"), where("__name__", "==", leagues[i].league));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.docs.length) {
        let doc = querySnapshot.docs[0];
        await updateDocument('leagues', doc.id, { commissioner: leagues[i].leagueid });
      }
    }
  }
  updateUserProfilePictures = async () => {
    //get all countries from firebase
    const q = query(collection(db, "users"));

    let resp = await getDocs(q);
    let users = resp.docs;
    let successfullyUpdated = 0;
    for (let i = 0; i < users.length; i++) {
      let user = users[i];
      let firstname = user.data().name.split(' ')[0].toLowerCase().trim();

      //upload the image to firebase storage
      const storage = getStorage();
      try {
        let storageRef = ref(storage, 'temporary-user-profile-pics/' + firstname + '.png');
        getDownloadURL(storageRef).then((downloadURL) => {
          //if download url exists update the country flag
          if (downloadURL) {
            console.log(downloadURL);
            updateDocument('users', user.id, { profilePic: downloadURL }).then(res => {


              //setStopRegistrationModalVisible(false);
            }).catch(err => {
              console.log(err);
            });
          }
          else {
            console.log('no image found for ' + firstname);
          }
        });
      }
      catch (err) {
        console.log(err);
      }

    }
    console.log('successfully updated ' + successfullyUpdated + ' users');
  }
  useEffect(() => {
    // setLoading(true);
    // loadPicks().then(
    //   () => setLoading(false)
    // );
    // setLoading(true);
    // batchRegisterUsers().then(
    //   () => setLoading(false)
    //   ).catch(
    //     (err) => {
    //       console.log(err);
    //       setLoading(false)
    //     }
    // );
  }, [])


  const handleOnchange = (text, input) => {
    setInputs(prevState => ({ ...prevState, [input]: text }));
  };

  const handleError = (error, input) => {
    setErrors(prevState => ({ ...prevState, [input]: error }));
  };
  return (
    <TealBackground>
      <Loader visible={loading} />
      <View style={{ paddingTop: 50, paddingHorizontal: 20, flex: 1, flexDirection: "column", justifyContent: 'space-between' }}>
        <View>
          <Text style={{ textAlign: 'center', color: COLORS.black, fontSize: 28, fontWeight: 'bold', paddingTop: 50, fontFamily: 'Gobold-Bold-Italic', textTransform: 'uppercase', color: '#FAE3C7', fontStyle: 'italic' }}>
            Let’s sign you in
          </Text>
          <Text style={{ textAlign: 'center', color: COLORS.sand, fontSize: 12, marginVertical: 10 }}>
            Welcome back, you’ve been missed!
          </Text>
          <View style={{ marginVertical: 20 }}>
            <Input
              onChangeText={text => handleOnchange(text, 'email')}
              onFocus={() => handleError(null, 'email')}
              iconName="mail-outline"
              placeholder="Email"
              error={errors.email}
            />
            <Input
              onChangeText={text => handleOnchange(text, 'password')}
              onFocus={() => handleError(null, 'password')}
              iconName="lock-closed-outline"
              placeholder="Password"
              error={errors.password}
              password
            />
            <Text
              onPress={() => navigation.navigate('ForgotPassword')}
              style={{
                color: COLORS.orange,
                textAlign: 'right',
                fontWeight: '500',
                fontSize: 12,
              }}>
              Forgot password?
            </Text>
            {askToRegister && <View style={{ flexDirection: 'row', marginLeft: 20, alignItems: 'center' }}>
              <Text style={{ color: COLORS.white, fontSize: 12 }}>*No user found, Please</Text>
              <Pressable onPress={() => navigation.navigate('Register', { newemailid: inputs?.email ?? '' })}><Text style={{ color: COLORS.orange }}> Register</Text></Pressable>
            </View>}
          </View>
        </View>
        <View style={{ flexDirection: "column", alignItems: 'center' }}>
          <Text
            onPress={() => navigation.navigate('Register')}
            style={{
              textAlign: 'center',
              color: COLORS.sand,
              fontSize: 12,
            }}>
            Not a member? <Text style={{ fontWeight: 'bold', fontSize: 12, color: COLORS.orange }}>Register</Text>
          </Text>
          <CustomButton title="Log In" onPress={validate} />
        </View>
      </View>
    </TealBackground>
  );
};

const style = StyleSheet.create({
  header: {
    paddingTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    justifyContent: "space-between"
  }
});
export default Login;