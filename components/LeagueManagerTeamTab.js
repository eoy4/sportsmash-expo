import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, Pressable } from 'react-native';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../config/firebaseConfig';
import COLORS from '../colors';
import { getLeagueEventResults, getUserDetails } from '../functions';
import { useEventsStore } from '../data/AppStores';
import SafeImage from './SafeImage';

export default function LeagueManagerTeamTab({ leagueDetails }) {
  const [managers, setManagers] = useState([]);
  const { leagueId, commissoner } = leagueDetails;
  const { events, setEvents, selectedEvent, setSelectedEvent } = useEventsStore();
  const [leagueEventResults, setLeagueEventResults] = useState([]);
  const [expandedUserId, setExpandedManagerId] = useState(null);
  const [userPicks, setUserPicks] = useState([]);


  useEffect(() => {
    getLeagueEventResults(leagueId, selectedEvent.id).then((data) => {
        setUserPicks(data?.[auth.currentUser.uid]?.scores?.[selectedEvent.id]?.picks ?? []);
    });
  }, [leagueId]);
  
  const PickItem = ({item}) => {
    return (
        <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',marginVertical:10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center',marginRight:50 }}>
            <Text style={{ color: COLORS.white, fontSize: 12 }}>{item?.results?.position}</Text>
            <SafeImage style={{ width: 40, height: 40, borderRadius: 20 }} source={{ uri: item?.results?.profilePic }} />
            <Text style={{ color: COLORS.white, fontSize: 12 }}>{item?.results?.firstName+' '+item?.results.lastName}</Text>
          </View>
          <Text style={{ color: COLORS.white, fontSize: 12 }}>{item?.results?.fantasyPoints?.toFixed(2) ?? 0}</Text>
        </View>
    );
  };
  const UserEventStats = () => {
    //create a view 
    //inside the view create three views
    return (
      <View style={{marginVertical:20,flexDirection:'row',borderColor:COLORS.burgundy,borderWidth:6,borderRadius:10,alignItems:'center',justifyContent:'center'}}>
        <View style={{flex:1,flexDirection:'row',height:45,backgroundColor:COLORS.darkblue,alignItems:"center",borderRightWidth:6,borderRightColor:COLORS.burgundy,justifyContent:'space-around'}}>
          <Text style={{color:COLORS.burgundy,fontFamily:'Gobold-Bold-Italic'}}>Team{"\n"}Points</Text>
          <Text style={{color:COLORS.sand,fontFamily:'CuteFont-Regular',fontSize:32}}>7800</Text>
        </View>
        <View style={{flex:1,flexDirection:'row',height:45,backgroundColor:COLORS.darkblue,alignItems:"center",borderRightWidth:6,borderRightColor:COLORS.burgundy,justifyContent:'space-around'}}>
          <Text style={{color:COLORS.burgundy,fontFamily:'Gobold-Bold-Italic'}}>Event{"\n"}Rank</Text>
          <Text style={{color:COLORS.sand,fontFamily:'CuteFont-Regular',fontSize:32}}>3/50</Text>
        </View>
      </View>
    );
  }
  return (
    <View style={{ marginHorizontal: 20, paddingTop: 20 }}>
      <UserEventStats />
      <FlatList
        data={userPicks}
        renderItem={({ item,index }) => <PickItem  item={item} index={index}/>}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        style={{ height: '80%' }}
      />
    </View>
  );
}
