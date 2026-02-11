import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  FlatList,
} from "react-native";
import React, { useEffect, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import COLORS from "../colors";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import { GlobalContext } from "../data/GlobalContext";
import { getCardinalSuffix, getDocuments, getDocumentsDict } from "../functions";
import {auth} from '../config/firebaseConfig';

export default function UserScores({ route,navigation }) {
    const ROUND_ABBREVIATIONS = {
        'Opening Round': 'OR',
        'Elimination Round': 'ER',
        'Round of 32': 'R32',
        'Round of 16': 'R16',
        'Quarterfinals': 'QF',
        'Semifinals': 'SF',
        'Finals': 'F',
      };

  const { globals, updateGlobals } = React.useContext(GlobalContext);
  const { selectedEvent } = globals;
  const {leagueId} = route.params;
  const userId = auth.currentUser.uid;
  const eventId = selectedEvent.id;

  
  const [countries, setCountries] = useState(null);
  const [leagues, setLeagues] = useState(null);
  const [events, setEvents] = useState(null);
  
  const [user,setUser] = useState(null);
  const [eventResults, setEventResults] = useState(null);
  const [userPicks, setUserPicks] = useState(null);
  const [eventPicks, setEventPicks] = useState(null);
  const [sortedPicks, setSortedPicks] = useState(null);
  
 
  const [leaderboard, setLeaderboard] = useState(null);
  const [userRank, setUserRank] = useState(null);
  const [userEventScore, setUserEventScore] = useState(null);


   // Whenever the userScores, userId, or leagueId change, get the user's rank and the leaderboard
   useEffect(() => {
    if (!userId || !eventResults || !eventPicks) { return; }
    
    const leaderboard = getLeaderboard(eventResults, eventPicks);
    const rank = leaderboard.findIndex((s) => s.userId === userId) + 1;

    setLeaderboard(leaderboard);
    setUserRank(rank);
    setUserEventScore(leaderboard.find((s) => s.userId === userId)?.score ?? 0);
  }, [userId, eventResults, eventPicks])


    // Get the countries and leagues at the start
    useEffect(() => {
        if (userId) {
            getDocuments('users', [['__name__', '==', userId]])
              .then((user) => {
                setUser(user[0]);
              });
        }

        getDocuments('countries')
          .then((countries) => {
            const countriesDict = countries.reduce((dict, c) => {
              dict[c.tricode] = c;
              return dict;
            }, [])
            setCountries(countriesDict);
          });
    
        getDocumentsDict('leagues')
          .then((leagues) => {
            setLeagues(leagues);
          });
    
        getDocuments('events')
          .then((events) => {
            setEvents(events.sort((a, b) => 
              new Date(a.startDate ?? 0).getTime() -
              new Date(b.startDate ?? 0).getTime()))
          });
      }, []);

  const loadEventResults = async () => {
   
    const resultsDocRef = doc(db, `eventResults/${eventId}`);

    const newUnsubscribeEventResults = onSnapshot(
      resultsDocRef,
      (doc) => {
        if (doc.exists()) {
          const results = doc.data();
          setEventResults(results || []);
          
        }
      },
      (error) => {
        console.error("Error subscribing to the document:", error);
      }
    );
  };
  
  const loadEventPicks = async () => {
    setUserPicks([]);
      
    getDocuments('picks', [['eventId', '==', eventId], ['leagueId', '==', leagueId]])
      .then((picks) => {
        if (!picks) {
          setEventPicks([]);
          setUserPicks([]);
          return;
        }
        setEventPicks(picks);
        const userPicks = picks.filter((p) => p.userid === userId);
        setUserPicks(userPicks);
      });
  };
  useEffect(() => {
    if (!userPicks || !eventResults || !leagueId) { return; }

    const allPicks = userPicks
      .filter((p) => p.leagueId === leagueId)
      .map((p) => ({
        box: p.box,
        gender: p.pickGender,
        ...(eventResults.scores?.[p.surferId] ?? {})
      }));

    const sortedPicks = {};
    const sortFnEnded = (a, b) => b.fantasyPoints - a.fantasyPoints;
    const sortFnLive = (a, b) => {
      if (a.gender === b.gender) {
        if (a.lastRound === b.lastRound) {
          if (a.lastHeatNumber === b.lastHeatNumber) {
            return b.avgHeatScore - a.avgHeatScore;
          } else {
            return a.lastHeatNumber - b.lastHeatNumber;
          }
        } else {
          return a.lastRound - b.lastRound;
        }
      } else {
        return a.gender === 'M' ? -1 : 1;
      }
    };

    if (eventResults.status === 'completed') {
      sortedPicks.results = allPicks.sort(sortFnEnded);
    } else {
      sortedPicks.active = allPicks
        .filter((p) => !p.eliminated)
        .sort(sortFnLive);
      sortedPicks.eliminated = allPicks
        .filter((p) => p.eliminated)
        .sort(sortFnEnded);
    }
    console.log('surisortedpicks',setSortedPicks);
    setSortedPicks(sortedPicks);
  }, [userPicks, eventResults, leagueId]);


  const getLeaderboard = (eventResults, eventPicks) => {
    if (!eventResults || !eventPicks) {
      return null;
    }

    const picsDict = eventPicks.reduce((dict, p) => {
      dict[p.userid] = dict[p.userid] || [];
      dict[p.userid].push(p);
      return dict;
    }, {});

    const eventLeaderboard = Object.entries(picsDict)
      .map(([userId, picks]) => ({
        userId,
        score: picks.reduce((score, p) => {
          const surferScore = eventResults.scores?.[p.surferId];
          // return score + surferScore.eliminated || surferScore.wonEvent ? surferScore.fantasyPoints : 0;
          return score + (surferScore.fantasyPoints ?? 0);
        }, 0),
      }))
      .sort((a, b) => b.score - a.score);

    return eventLeaderboard;
  };
  useEffect(() => {
    loadEventResults();
    loadEventPicks();
  }, []);

  const BackButton = () => {
    return (
      <View style={styles.header}>
        <TouchableOpacity
          onPress={navigation.goBack}
        >
          <Ionicons name="arrow-back-outline" size={30} color={COLORS.sand} />
        </TouchableOpacity>
      </View>
    );
  };
  const renderItem = ({ item }) => (
    <View
      style={{
        backgroundColor: '#141725',
        borderRadius: 10,
        padding: 10,
        borderWidth: 7,
        borderColor: '#64384B',
        marginVertical: 5,
        marginHorizontal: 16,
      }}
    >
      <Image source={item.profilePic} alt={item.tricode} />
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderColor: '#64384B',
          borderBottomWidth: 3,
          borderRadius: 3,
          paddingBottom: 10,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image
            source={countries[item.country]?.flag}
            alt={item.country}
            style={{ /* add any specific styles for the image here */ }}
          />
          <Text
            style={{
              color: COLORS.sand,
              fontSize: 20,
              fontFamily: 'Gobold-Bold-Italic',
              textTransform: 'uppercase',
            }}
          >
            {item.firstName?.[0]}. {item.lastName}
          </Text>
        </View>
        <Text
          style={{
            color: COLORS.sand,
            fontFamily: 'Gobold-Bold-Italic',
            fontSize: 15,
          }}
        >
          {item.position}
          {getCardinalSuffix(item.position)} place
        </Text>
      </View>
      <View
        style={{
          borderColor: '#fff',
          borderWidth: 0.1,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 5,
        }}
      >
        <Text
          style={{
            fontSize: 12,
            color: COLORS.darkred,
            fontFamily: 'Gobold-Bold-Italic',
          }}
        >
          points
        </Text>
        <Text
          style={{
            color: COLORS.sand,
            fontSize: 50,
            fontFamily: 'CuteFont-Regular',
          }}
        >
          {Number(item.fantasyPoints).toFixed(2)}
        </Text>
      </View>
    </View>
  );

  const formatUserEventScore = () => {
    return Number(userEventScore).toFixed(2);
  }

  return (
    <SafeAreaView style={{ flex: 1, paddingHorizontal: 20 }}>
      <BackButton />
      <View style={{flexDirection:'column',alignItems:'center',marginHorizontal:16,marginBottom:10}}>
                    <Image
                        style={{width:100,height:100,borderRadius:50}}
                        source={ {uri:user?.profilePic,cache: 'force-cache'}}
                  />
                  <Text style={{fontSize:30,color:COLORS.sand, fontFamily: 'Gobold-Bold-Italic',textTransform:'uppercase',paddingRight:10,marginTop:10}}>{user?.name}</Text>
      </View>
              <View >
                {leagueId && eventId ? (
                <View style={{
                    backgroundColor: '#141725',
                    borderRadius: 10,
                    padding: 10,
                    borderWidth: 7,
                    borderColor: '#64384B',
                    marginVertical: 5,
                    marginHorizontal: 16,
                    
                    flexDirection:'row',
                  }}>
                  <View style={{flex:2, flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderColor: '#64384B',borderRightWidth:2,paddingRight:15,marginRight:15}}>
                      <Text style={{color:COLORS.darkred,fontFamily:'Gobold-Bold-Italic',fontSize:10,textTransform:'uppercase'}}>Event Score</Text>
                      <Text style={{fontFamily: 'CuteFont-Regular',color:COLORS.sand,fontSize:35,}}>{formatUserEventScore()}</Text>
                  </View>
                  <View style={{flex:1, flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
                      <Text  style={{color:COLORS.darkred,fontFamily:'Gobold-Bold-Italic',fontSize:10,textTransform:'uppercase'}}>Rank</Text>
                      <Text style={{fontFamily: 'CuteFont-Regular',color:COLORS.sand,fontSize:35}}>{userRank}/{leaderboard?.length}</Text>
                  </View>
                </View>
                )
                : eventId ? <Text className="text-center side-lines">Select a league</Text>
                : <Text className="text-center side-lines">Select an event</Text>}
              </View>
      {leagueId && eventId && userPicks && eventResults ? (
          <>
          {sortedPicks?.results?.length > 0 ? (<>
            <FlatList
            data={sortedPicks.results}
            renderItem={renderItem}
            keyExtractor={(item, index) => `result-${index}`}
          />
          </>)
          : ''}
          {sortedPicks?.active?.length > 0 ? (<>
            <View className="mypicks-section section-active">
              <View className="container">
                <Text className="side-lines"><Text>Active Surfers</Text></Text>
                {sortedPicks.active.map((pick, pickIdx) => (
                  <View className="row" key={`active-${pickIdx}`}>
                    <View className="col">
                      <View className="row border d-flex p-0 mb-3">
                        <View className="col px-0">
                          <View className="athlete-image d-none">
                            <Image src={pick.profilePic} alt={pick.name} />
                          </View>
                          <View className="athlete-info d-flex flex-column">
                            <View className="d-flex justify-content-between align-items-end info-section py-3">
                              <View className="d-flex align-items-start">
                                <Image className="pick-country-flag" src={countries[pick.country]?.flag} alt={pick.country} />
                                <View>
                                  <Text className="athlete-name">
                                      {pick.firstName?.[0]}. {pick.lastName}
                                  </Text>
                                  <Text>Heat {pick.lastHeatNumber}</Text>
                                </View>
                              </View>
                                <View className="text-end">
                                  <Text className="athlete-rank">{ROUND_ABBREVIATIONS[pick.lastRoundName] ?? pick.lastRoundName}</Text>
                                  <Text className="text-muted">Heat Average {Number(pick.averageHeatScore).toFixed(2)}</Text>
                                </View>
                            </View>
                            {pick.lastRound !== 1 || !!pick.averageHeatScore ? (
                              <View className="d-flex justify-content-between info-section">
                                  <Text className="color-secondary">Provisional Points</Text>
                                  <Text className="points athlete-points">{Number(pick.fantasyPoints).toFixed(2)}</Text>
                              </View>
                            ) : ''}
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </>)
          : ''}
          {sortedPicks?.eliminated?.length > 0 ? (<>
            <View className="mypicks-section section-eliminated">
              <View className="container">
                <Text className="side-lines"><Text>Eliminated Surfers</Text></Text>
                {sortedPicks.eliminated.map((pick, pickIdx) => (
                  <View className="row" key={`eliminated-${pickIdx}`}>
                    <View className="col">
                      <View className="row border d-flex p-0 mb-3">
                        <View className="col px-0">
                          <View className="athlete-image d-none">
                            <Image src={pick.profilePic} alt={pick.name} />
                          </View>
                          <View className="athlete-info d-flex flex-column">
                            <View className="d-flex justify-content-between info-section py-3">
                              <View>
                                <View className="athlete-name">
                                  <Image className="pick-country-flag" src={countries[pick.country]?.flag} alt={pick.country} />
                                 <Text>{pick.firstName?.[0]}. {pick.lastName}</Text> 
                                </View>
                              </View>
                              <View>
                                <Text className="athlete-rank">{pick.position} {getCardinalSuffix(pick.position)} place</Text>
                              </View>
                            </View>
                            <View className="d-flex justify-content-between info-section">
                                <Text className="color-secondary">Points</Text>
                                <Text className="points athlete-points">{Number(pick.fantasyPoints).toFixed(2)}</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </>)
          : ''}
          </>
        ) : ''}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  header: {
    paddingTop: 20,
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    justifyContent: "space-between",
  },
  
  
});
