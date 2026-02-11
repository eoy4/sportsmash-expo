import { View, Text, SafeAreaView, Image, TouchableOpacity } from 'react-native'
import React, { useState, useEffect } from 'react'
import COLORS from '../colors'
import CustomButton from '../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FlatList } from 'react-native-gesture-handler';
import LargeBoldText from '../components/LargeBoldText';
import SmallLightText from '../components/SmallLightText';
import { auth, firebase } from '../config/firebaseConfig';
import Loader from '../components/Loader';
import { getUserLeagues } from '../functions';
import { GlobalContext } from '../data/GlobalContext';
import SafeImage from '../components/SafeImage';
import TealBackground from '../components/TealBackground';

export default function Home({ navigation }) {
  const [leagueCount, setLeageCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const { globals, updateGlobals } = React.useContext(GlobalContext);
  const { userLeagues } = globals;
  useEffect(() => {
    //set loading 
    setLoading(true);
    getUserLeagues(auth.currentUser.uid).then(res => { setLoading(false); updateGlobals({ ...globals, userLeagues: res }) });
    //get all the leaguemanager record where user exists.
    //get all the user leagues from league from above.
    // setLoading(true);
    // auth.onAuthStateChanged(currentUser => {
    //   if (currentUser) {
    //     //id,name,userid,role,league_pic
    //    //get all leagues that user is present in 
    //     const userleaguesRef =  firebase.firestore().collection('leaguemembers');
    //     userleaguesRef.where("userid","==",currentUser.uid)
    //       .onSnapshot(snapshot => {
    //           snapshot.forEach(userleaguessnapshot => {
    //               const leaguesRef = firebase.firestore().collection('leagues');
    //               let userleagueids = userleaguessnapshot.map(userleaguessnapshot => userleaguessnapshot.leagueId)
    //               leaguesRef.where("uid","in",[userleagueids]).onSnapshot(leaguesSnapshot => {
    //                   setUserLeagues(leaguesSnapshot);
    //               })
    //           });
    //       });
    //   } else {
    //      navigation.navigate('Login');
    //   }
    // });

  }, [])



  const WelcomeTextContainer = () => {
    return (
      <View style={{ justifyContent: 'center', alignItems: 'center', height: "100%", marginHorizontal: 50 }}>
        <LargeBoldText text="Welcome! Let’s get you started" />
        <SmallLightText text="You're not part of any leage yet" style={{ marginTop: 5, color: COLORS.sand }} />
        <SmallLightText text=" Start by joining an existing league or 
        create a new league of your own." style={{ marginTop: 18, marginHorizontal: 35, textAlign: 'center', color: COLORS.sand }} />
      </View>
    );
  }
  const HeaderBar = () => {
    return (
      <View style={{ flexDirection: 'row', justifyContent: "space-between" }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: "center" }}>
          <Text style={{ paddingLeft: 10, fontSize: 22, fontWeight: 'bold', fontFamily: 'Gobold-Bold-Italic', color: '#FAE3C7' }}>MY LEAGUES</Text>
        </View>
      </View>
    )
  }
  const LeagueStats = () => {
    //create a view 
    //inside the view create three views
    return (
      <View style={{ marginVertical: 20, width: 234, flexDirection: 'row', borderColor: COLORS.burgundy, borderWidth: 6, borderRadius: 10 }}>
        <View style={{ flex: 1, flexDirection: 'column', height: 45, backgroundColor: COLORS.darkblue, alignItems: "center", borderRightWidth: 6, borderRightColor: COLORS.burgundy }}>
          <Text style={{ color: COLORS.burgundy, fontFamily: 'Gobold-Bold-Italic' }}>Managers</Text>
          <Text style={{ color: COLORS.sand, fontFamily: 'CuteFont-Regular', fontSize: 32 }}>7</Text>
        </View>
        <View style={{ flex: 1, flexDirection: 'column', height: 45, backgroundColor: COLORS.darkblue, alignItems: "center", borderRightWidth: 6, borderRightColor: COLORS.burgundy }}>
          <Text style={{ color: COLORS.burgundy, fontFamily: 'Gobold-Bold-Italic' }}>My Rank</Text>
          <Text style={{ color: COLORS.sand, fontFamily: 'CuteFont-Regular', fontSize: 32 }}>2</Text>
        </View>
        <View style={{ flex: 1, flexDirection: 'column', height: 45, backgroundColor: COLORS.darkblue, alignItems: "center", borderRightWidth: 6, borderRightWidth: COLORS.burgundy }}>
          <Text style={{ color: COLORS.burgundy, fontFamily: 'Gobold-Bold-Italic' }}>My Points</Text>
          <Text style={{ color: COLORS.sand, fontFamily: 'CuteFont-Regular', fontSize: 32 }}>980</Text>
        </View>
      </View>
    );
  }
  const LeagueAttributes = ({ icon, name, value, backgroundColor, iconColor, iconName }) => {
    return (
      <View style={{ flexDirection: "column", justifyContent: "space-between", alignItems: 'center', marginHorizontal: 10 }}>
        <View style={{ borderRadius: '50%', width: 30, height: 30, backgroundColor: backgroundColor, justifyContent: 'center', alignItems: 'center' }}>
          <Ionicons name={iconName} size={16} color={iconColor} style={{ padding: 5 }} />
        </View>
        <Text style={{ fontSize: 12, fontWeight: '500', marginTop: 6 }}>{name}</Text>
        <Text style={{ fontWeight: '700', fontSize: 16 }}>{value}</Text>
      </View>
    );
  }
  const LeagueCard = ({ item }) => {
    let { leagueId, name, leaguePicture, commissoner, code, registrationStatus } = item;
    return (

      <TouchableOpacity onPress={() => navigation.navigate('LeagueDetail', { leagueId, leagueName: name, inviteCode: code, commissoner, leaguePicture, registrationStatus })}>
        <View style={{ backgroundColor: '#396D73', position: 'relative', padding: 30, width: '100%', height: 240, borderColor: COLORS.sand, borderWidth: 1, borderRadius: 15, marginVertical: 10, justifyContent: 'space-between', alignItems: 'center', fontSize: 18 }}>
          {auth.currentUser.uid == commissoner && <View style={{ position: 'absolute', left: 20, top: 20, backgroundColor: COLORS.darkred, borderRadius: 5 }}>
            <Text style={{ fontSize: 9, color: COLORS.white, padding: 5 }}>Commissioner</Text>
          </View>}
          <View>
            <SafeImage
              style={{ width: 70, height: 70, borderRadius: 35 }}
              source={{ uri: leaguePicture }}
            />
          </View>
          <Text style={{ paddingTop: 10, fontSize: 18, fontWeight: "500", fontFamily: 'Gobold-Bold-Italic', color: '#FAE3C7', textTransform: 'uppercase' }}>{name}</Text>
          <View style={{ flexDirection: "row", justifyContent: 'space-between' }}>
            <LeagueStats />
          </View>
        </View>
      </TouchableOpacity>
    );
  }
  const LeagueCards = () => {
    return <View style={{ paddingHorizontal: 20 }}>
      <HeaderBar />
      <FlatList
        data={userLeagues}
        renderItem={LeagueCard}
        showsVerticalScrollIndicator={false}
        keyExtractor={item => item.leagueId}
      />
    </View>
  }
  const JoinLeagueButton = () => {
    return <CustomButton title={leagueCount == 0 ? "Join a Leage" : "Join another League"} onPress={() => { navigation.navigate('JoinLeague', { userLeagues }) }} />;
  }
  const CreateLeagueButton = () => {
    return <CustomButton title={leagueCount == 0 ? "Create a League" : "Create another League"} backgroundcolor={COLORS.darkred} marginVertical={5} onPress={() => { navigation.navigate('CreateLeague') }} />;
  }

  return (
    <SafeAreaView style={{ flex: 1, paddingHorizontal: 20 }}>
      <TealBackground>
        <Loader visible={loading} />
        <View style={{ flex: 3 }}>
          {userLeagues.length == 0 ? <WelcomeTextContainer /> : <LeagueCards />}
        </View>
        <View style={{ flex: 1, margin: 20, flexDirection: "column" }}>
          <JoinLeagueButton />
          <CreateLeagueButton />
        </View>
      </TealBackground>
    </SafeAreaView>
  )
}