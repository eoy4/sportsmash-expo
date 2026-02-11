import { NavLink, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import logo from './logo.svg';
import "./my-picks.css";
import { Spinner } from "react-bootstrap";

import {
  collection, doc, onSnapshot
} from "firebase/firestore";
import { getCardinalSuffix } from "../app/helpers/string.helpers";
import { getDocument, getDocuments, getDocumentsDict } from "../functions";
import { db } from "../config/firebaseConfig";
import { Image, View } from "react-native";

const ROUND_ABBREVIATIONS = {
  'Opening Round': 'OR',
  'Elimination Round': 'ER',
  'Round of 32': 'R32',
  'Round of 16': 'R16',
  'Quarterfinals': 'QF',
  'Semifinals': 'SF',
  'Finals': 'F',
};

function MyPicks() {

  const { userId, eventId, leagueId: leagueIdParam } = useParams();

  const [leagueId, setLeagueId] = useState(leagueIdParam);

  const [countries, setCountries] = useState(null);
  const [leagues, setLeagues] = useState(null);
  const [events, setEvents] = useState(null);

  const [event, setEvent] = useState(null);
  const [user, setUser] = useState(null);

  const [userLeagues, setUserLeagues] = useState(null);
  const [userScores, setUserScores] = useState(null);
  const [userPicks, setUserPicks] = useState(null);
  const [sortedPicks, setSortedPicks] = useState(null);

  const [eventPicks, setEventPicks] = useState(null);
  const [eventResults, setEventResults] = useState(null);

  const [leaderboard, setLeaderboard] = useState(null);
  const [userRank, setUserRank] = useState(null);
  const [userEventScore, setUserEventScore] = useState(null);

  const [unsubscribeEventResults, setUnsubscribeEventResults] = useState(() => () => { });
  const [unsubscribeUserScores, setUnsubscribeUserScores] = useState(() => () => { });

  // const [gender, setGender] = useState('M');
  // const [myPicks, setmyPicks] = useState('M');

  const getLeaderboard = (eventResults, eventPicks) => {
    if (!eventResults || !eventPicks) { return null; }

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
        }, 0)
      }))
      .sort((a, b) => b.score - a.score);

    return eventLeaderboard;
  };


  // Get the countries and leagues at the start
  useEffect(() => {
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

  useEffect(() => {
    setLeagueId(leagueIdParam);
  }, [leagueIdParam]);


  // Whenever leagues, or picks change, filter the relevant leagues and set them to the state
  useEffect(() => {
    if (!leagues || !userPicks) { return; }

    const userLeagues = Object.values(leagues).filter((l) => userPicks.some((p) => p.leagueId === l.id));
    setUserLeagues(userLeagues);
    if (userLeagues.length === 1) {
      setLeagueId(userLeagues[0].id);
    }
  }, [leagues, userPicks])


  // Whenever the userId, eventId, or leagueId change, get the picks, results, user, and event.
  useEffect(() => {
    if (userId) {
      getDocuments('users', [['id', '==', userId]])
        .then((user) => {
          setUser(user);
        });
    }

    if (eventId) {
      getDocument('events', eventId)
        .then((event) => {
          setEvent(event);
        });
    }

    if (userId && eventId && leagueId) {
      unsubscribeEventResults?.();
      unsubscribeUserScores?.();

      setUserPicks([]);

      getDocuments('picks', [['eventId', '==', eventId], ['leagueId', '==', leagueId]])
        .then((picks) => {
          if (!picks) {
            setEventPicks([]);
            setUserPicks([]);
            return;
          }
          // const leagues = [...new Set(picks.map((p) => p.leagueId))];
          // const firstLeague = leagues[0];
          // if (!firstLeague) { setPicks([]); return; }
          // const filteredPicks = picks.filter((p) => p.leagueId === firstLeague);
          setEventPicks(picks);
          const userPicks = picks.filter((p) => p.userid === userId);
          setUserPicks(userPicks);
        });



      const resultsDocRef = doc(db, `eventResults/${eventId}`);

      const newUnsubscribeEventResults = onSnapshot(resultsDocRef, (doc) => {
        if (doc.exists()) {
          const results = doc.data();
          setEventResults(results || []);
        }
      }, (error) => {
        console.error('Error subscribing to the document:', error);
      });
      setUnsubscribeEventResults(() => newUnsubscribeEventResults);

      const userScoresCollectionRef = collection(db, 'userScores');
      const newUnsubscribeUserScores = onSnapshot(userScoresCollectionRef, (querySnapshot) => {
        const userScores = {};
        querySnapshot.forEach((doc) => {
          userScores[doc.id] = doc.data();
        });
        setUserScores(userScores);
      }, (error) => {
        console.error('Error subscribing to the document:', error);
      });
      setUnsubscribeUserScores(() => newUnsubscribeUserScores);

      return () => {
        console.log('unsubbing');
        newUnsubscribeEventResults();
        newUnsubscribeUserScores();
      }
    } else if (!leagueId && userId) {
      getDocuments('picks', [['eventId', '==', eventId], ['userid', '==', userId]])
        .then((picks) => {
          if (!picks) {
            setUserPicks([]);
            return;
          }
          // const leagues = [...new Set(picks.map((p) => p.leagueId))];
          // const firstLeague = leagues[0];
          // if (!firstLeague) { setPicks([]); return; }
          // const filteredPicks = picks.filter((p) => p.leagueId === firstLeague);
          setUserPicks(picks);
        });
    } else {
      setUserPicks(null);
    }
  }, [userId, eventId, leagueId]);


  // Whenever the userScores, userId, or leagueId change, get the user's rank and the leaderboard
  useEffect(() => {
    if (!userId || !eventResults || !eventPicks) { return; }

    const leaderboard = getLeaderboard(eventResults, eventPicks);
    const rank = leaderboard.findIndex((s) => s.userId === userId) + 1;

    setLeaderboard(leaderboard);
    setUserRank(rank);
    setUserEventScore(leaderboard.find((s) => s.userId === userId)?.score ?? 0);
  }, [userId, eventResults, eventPicks])


  // Whenever the userPicks, results, or leagueId change, sort the user's picks and calculate the display info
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
    setSortedPicks(sortedPicks);
  }, [userPicks, eventResults, leagueId]);


  const formatUserEventScore = () => {
    return Number(userEventScore).toFixed(2);
  }

  const title = 'Results';

  return (
    <>
      <View className="main-container mypicks">
        <View className="header row justify-content-between align-items-center py-2 px-3">

          <View className="col-sm-4 header-left d-flex align-items-center">
            <Image src={logo} alt="" className="navbar-logo me-2" />
            <Text className="header-title">Sportsmash</Text>
          </View>

          <View className="col-sm-8 header-right d-flex align-items-center">
            {leagueId && eventId && leagues?.[leagueId] && (<Text>
              {userLeagues?.length > 1 && <i className="bi bi-arrow-left"></i>} <NavLink to={`/mypicks/${userId}/${eventId}`}>{leagues[leagueId].name}</NavLink>
            </Text>)}
            {leagueId && eventId && leagues?.[leagueId] && event?.name && <Text className="mx-3 d-none d-sm-inline">|</Text>}
            <NavLink to={`/mypicks/${userId}`}>
              <View className="event-info d-flex align-items-center">
                {eventId && countries && event && (<Image className="event-country-flag me-2" src={countries[event.country]?.flag} alt={event.country} />)}
                {eventId ? <Text>{event?.name}</Text> : <Text>Select an Event</Text>}
              </View>
            </NavLink>
          </View>
        </View>

        <View className="mypicks-section">
          <View className="container">
            <View className="main-title">
              <h1 className="side-lines">{title}</h1>
            </View>
          </View>
        </View>

        <View className="mypicks-section">
          <View className="container">
            <View className="row mb-3">
              <View className="col">
                <View className="manager-info d-flex align-items-center">
                  <View className="manager-image circle-image-frame border me-2">
                    <Image src={user?.profilePic} alt="" />
                  </View>
                  <Text className="m-0">{user?.name}</Text>
                </View>
              </View>
            </View>

            <View className="row">
              <View className="col">
                {leagueId && eventId ? (
                  <View className="row border mb-3 flex-row">
                    <View className="info-section col-sm-8 justify-content-between py-3">
                      <Text className="w-25 color-secondary">Event Score</Text>
                      <Text className="points athlete-points">{formatUserEventScore()}</Text>
                    </View>
                    <View className="info-section col-sm-4 justify-content-between py-3">
                      <Text className="color-secondary">Rank</Text>
                      <Text className="athlete-rank">{userRank}/{leaderboard?.length}</Text>
                    </View>
                  </View>
                )
                  : eventId ? <Text className="text-center side-lines">Select a league</Text>
                    : <Text className="text-center side-lines">Select an event</Text>}
              </View>
            </View>
          </View>
        </View>

        {leagueId && eventId && userPicks && eventResults ? (
          <>
            {sortedPicks?.results?.length > 0 ? (<>
              <View className="mypicks-section section-active">
                <View className="container">
                  <Text className="side-lines"><Text>Final Results</Text></Text>
                  {sortedPicks.results.map((pick, pickIdx) => (
                    <View className="row" key={`result-${pickIdx}`}>
                      <View className="col">
                        <View className="row border d-flex p-0 mb-3">
                          <View className="col">
                            <View className="athlete-image d-none">
                              <Image src={pick.profilePic} alt={pick.tricode} />
                            </View>
                            <View className="athlete-info d-flex flex-column">
                              <View className="d-flex justify-content-between info-section py-3">
                                <h3 className="athlete-name">
                                  <Image className="pick-country-flag" src={countries[pick.country]?.flag} alt={pick.country} />
                                  {pick.firstName?.[0]}. {pick.lastName}
                                </h3>
                                <Text className="athlete-rank">{pick.position}<sup>{getCardinalSuffix(pick.position)}</sup> place</Text>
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
                                    <h3 className="athlete-name">
                                      <Text className="d-inline-flex">
                                        {pick.firstName?.[0]}. {pick.lastName}
                                      </Text>
                                    </h3>
                                    <Text><small className="text-muted">Heat {pick.lastHeatNumber}</small></Text>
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
                                  <h3 className="athlete-name">
                                    <Image className="pick-country-flag" src={countries[pick.country]?.flag} alt={pick.country} />
                                    {pick.firstName?.[0]}. {pick.lastName}
                                  </h3>
                                </View>

                                <View>
                                  <Text className="athlete-rank">{pick.position}<sup>{getCardinalSuffix(pick.position)}</sup> place</Text>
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
        ) : leagueId && eventId
          ? <View className="p-4 text-center">
            <Spinner className="text-light" as="Text" animation="border" size="md" role="status" aria-hidden="true"></Spinner>
          </View>
          : eventId ? <View className="select-a-league mypicks-section">
            <View className="container">
              <ul className="leagues-list">
                {userLeagues?.map((league, leagueIdx) => (
                  <li key={'league-' + leagueIdx}>
                    <NavLink to={`/mypicks/${userId}/${eventId}/${league.id}`}>
                      {league.name} <i className="bi bi-arrow-right"></i>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </View>
          </View>
            : <View className="select-an-event mypicks-section">
              <View className="container">
                <ul className="leagues-list">
                  {events?.map((event, eventIdx) => (
                    <li key={'event-' + eventIdx}>
                      <NavLink to={`/mypicks/${userId}/${event.id}`}>
                        <Image className="event-country-flag me-2" src={countries?.[event.country]?.flag} alt={event.country} />
                        {event.name} <i className="bi bi-arrow-right"></i>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </View>
            </View>
        }
      </View>
    </>
  );
}

export default MyPicks;