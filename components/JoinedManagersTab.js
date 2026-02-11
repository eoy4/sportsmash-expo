import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, Pressable, Alert } from 'react-native';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../config/firebaseConfig';
import COLORS from '../colors';
import { closeRegistration, getDocument, getLeagueEventResults, getUserDetails, getUserLeagues } from '../functions';
import { useEventsStore } from '../data/AppStores';
import Collapsible from 'react-native-collapsible';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import CustomButton from './CustomButton';
import { GlobalContext } from '../data/GlobalContext';
import SafeImage from './SafeImage';


export default function JoinedManagersTab({ leagueDetails }) {
  const [managers, setManagers] = useState([]);
  const { leagueId, commissoner } = leagueDetails;
  const { events, setEvents, selectedEvent, setSelectedEvent } = useEventsStore();
  const [leagueEventResults, setLeagueEventResults] = useState([]);
  const [expandedUserId, setExpandedManagerId] = useState(null);
  const [registrationStatus,setRegistrationStatus] = useState('loading');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    //get the registration status of the league
    //just get the registration status of the league without any listener
    getDocument('leagues', leagueId)
        .then((league) => {
          setRegistrationStatus(league?.registrationStatus);
          setLoading(false);
      })
      .finally(() => setLoading(false));
  }, [
    registrationStatus
  ]);
  const copyToClipboard = async () => {
    if(!leagueDetails?.inviteCode)
      return;
    await Clipboard.setStringAsync(leagueDetails?.inviteCode);
    alert(`Invite code ${leagueDetails?.inviteCode} copied to clipboard`);
  };

  const getLeagueManagerScore = (userId) => {
    const score =
      leagueEventResults?.[userId]?.scores?.[selectedEvent.id]?.totalScore ?? 0;
    return score.toFixed(2);
  };

  useEffect(() => {
    setLoading(true);
    getLeagueEventResults(leagueId, selectedEvent.id).then((data) => {
      setLeagueEventResults(data);
    }).finally(() => setLoading(false));
    const q = query(collection(db, 'leaguemanager'), where('league', '==', leagueId));
    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      let tempManagers = [];
      for (const doc of querySnapshot.docs) {
        let leagueManagerDetails = doc.data();
        try {
          const { name, profilePic } = await getUserDetails(leagueManagerDetails.user);
          leagueManagerDetails.managerName = name;
          leagueManagerDetails.profilePic = profilePic;
          tempManagers.push({
            leagueManagerId: doc.id,
            ...leagueManagerDetails,
            leagueManagerUserId: leagueManagerDetails.user,
          });
        } catch (error) {}
      }
      setManagers(tempManagers);
    });

    return () => {
      unsubscribe();
    };
  }, [leagueId]);

  const getLeagueManagerPicks = (userId) => {
    const picks = leagueEventResults?.[userId]?.scores?.[selectedEvent.id]?.picks ?? [];
    return picks;
  };

  const PickItem = ({item}) => {
    return (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',marginVertical:10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center',marginRight:50 }}>
            <Text style={{ color: COLORS.white, fontSize: 12 }}>{item?.results?.position}</Text>
            <SafeImage style={{ width: 40, height: 40, borderRadius: 20 }} source={{ uri: item?.results?.profilePic }} />
            <Text style={{ color: COLORS.white, fontSize: 12 }}>{item?.results?.firstName+' '+item?.results.lastName}</Text>
          </View>
          <Text style={{ color: COLORS.white, fontSize: 12 }}>{item?.results?.fantasyPoints?.toFixed(2) ?? 0}</Text>
        </View>
    );
  };

   const PicksList = ({managerItem}) => {
    return (
      <Collapsible collapsed={managerItem?.leagueManagerUserId!==expandedUserId}>
        <View  style={{width:'70%',display:'flex',alignItems:'flex-end',marginVertical:5}}>
      <FlatList
        data={getLeagueManagerPicks(managerItem?.leagueManagerUserId)}
        renderItem={({ item }) => <PickItem item={item} />}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}    
      />
      </View>
      </Collapsible>
    );
  };

  const ManagerItem = ({ item,index }) => {
    const { profilePic, managerName,  user, leagueManagerUserId } = item;
    return (
      <>
        <TouchableOpacity
              style={{ flexDirection: 'row', marginVertical:5,padding:5 }}
              onPress={() => {
                console.log('selectedEvent',selectedEvent.id)
                if(selectedEvent.id === 9999) return;
                if (expandedUserId === user) {
                  setExpandedManagerId(null);
                  return;
                } else setExpandedManagerId(user);
              }}
            >
              <View style={{ position: 'relative' }}>
                <SafeImage style={{ width: 60, height: 60, borderRadius: 30 }} source={{ uri: profilePic }} />
              </View>
              <View
                style={{
                  flexDirection: 'column',
                  justifyContent: 'center',
                  marginLeft: 15,
                }}
              >
                {user === commissoner && (
                  <View
                    style={{
                      marginBottom: 5,
                      backgroundColor: COLORS.darkred,
                      borderRadius: 5,
                      alignSelf: 'flex-start',
                    }}
                  >
                    <Text style={{ fontSize: 9, color: COLORS.white, padding: 5 }}>Commissioner</Text>
                  </View>
                )}
                <Text
                  style={{
                    color: COLORS.darkblue,
                    fontSize: 14,
                    fontWeight: '500',
                    color: COLORS.sand,
                    fontFamily: 'Gobold-Bold-Italic',
                  }}
                >
                  {managerName}
                </Text>
                {selectedEvent?.id !== 9999 && (<Text style={{ color: '#fff', fontSize: 10, fontWeight: '500', marginTop: 5 }}>
                  {getLeagueManagerScore(leagueManagerUserId)}
                </Text>)}
              </View>
        </TouchableOpacity>
        <PicksList managerItem={item}/>
      </>
    );
  };

  const InviteMemberButton = () => {
   return  (<>
    <TouchableOpacity
          style={{ flexDirection: 'row', marginVertical:5,padding:5 }}
          onPress={copyToClipboard}>
           <View style={{height:60,width:60,backgroundColor:COLORS.darkred, borderRadius:30,justifyContent:'center',alignItems:'center'}}>
            <Ionicons name='copy-outline' size={20} color={'white'}/>
           </View>
          <View
            style={{
              flexDirection: 'column',
              justifyContent: 'center',
              marginLeft: 15,
            }}
          >
            <Text
              style={{
                color: COLORS.darkblue,
                fontSize: 14,
                fontWeight: 'bold',
                color: COLORS.sand,
                fontStyle: 'italic',
                
              }}
            >
              {leagueDetails.inviteCode ? leagueDetails.inviteCode : ''}
            </Text>
            <Text 
              style={{
                color: COLORS.darkblue,
                fontSize: 10,
                //italic
                fontStyle: 'italic',
                
                color: COLORS.sand,
              }}>
              Share this code to invite new members
            </Text>
          </View>
    </TouchableOpacity>
    </>);
  };


  const closeRegistrationForLeague = async () => {
    //show alert with cancel and confirm
    Alert.alert(
      'Close Registration',
      'Are you sure you want to close registration for this league?',
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: async () => {
            await closeRegistration(leagueId);
            setRegistrationStatus('closed');
          },
        },
      ]
    );
  }
  
  if(loading)
  {
    return (<View style={{height:'70%',justifyContent:'center',alignItems:'center'}}>
      <Text style={{color:'white'}}>Please wait...</Text>
    </View>);
  }
  return (
    <View style={{position:'relative', marginHorizontal: 20, paddingTop: 20 }}>
      {auth.currentUser.uid === commissoner && <InviteMemberButton />}
      <FlatList
        data={managers}
        renderItem={({ item,index }) => <ManagerItem item={item} index={index}/>}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.leagueManagerId}
        style={{ height: '70%' }}
      />
      {(registrationStatus==='open' || registrationStatus === undefined || registrationStatus === null) && auth.currentUser.uid===commissoner ? <View style={{position:'absolute',bottom:0,flexDirection:'column',justifyContent:'center',alignItems:'center',width:'100%'}}>
        <CustomButton title={"Close Registration"}  backgroundcolor={COLORS.darkred} marginVertical={5} onPress={closeRegistrationForLeague} />
      </View>:null}
    </View>
  );
}
