import { auth, db } from './config/firebaseConfig';
import { collection, query, where, getDocs, doc, addDoc, setDoc, getDoc, deleteDoc } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';

const getSportId = async (sportname) => {
  const q = query(collection(db, "sports"), where("name", "==", sportname));
  const querySnapshot = await getDocs(q);

  for (var i in querySnapshot.docs) {
    const doc = querySnapshot.docs[i]
    return doc.id;
  }
}
/**
     * It takes a collection name, a key to use as the dictionary key, and any number of where clauses,
     * and returns a dictionary of documents from that collection
     * @param collectionName - The name of the collection to query.
     * @param [byKey=id] - The key to use as the key in the dictionary.
     * @param whereClauses - An array of where clauses. Each where clause is an object with the following
     * properties:
     * @returns A dictionary of documents from the collection.
     */
const getDocumentsDict = async (collectionName, byKey = 'id', whereClauses) => {
  const docs = await this.getDocuments(collectionName, whereClauses);
  return docs.reduce((dict, doc) => ({ ...dict, [doc[byKey]]: doc }), {});
}
const getLeagueEventResults = async (leagueId, eventId) => {
  const res = await fetch(
    `https://us-central1-super-fantasy-surf.cloudfunctions.net/getLeagueScoresRest?leagueId=${leagueId}&eventIds[]=${eventId}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
  const data = await res.json();
  return data
};

export function getCardinalSuffix(num) {
  const j = num % 10;
  const k = num % 100;

  if (j === 1 && k !== 11) {
    return 'st';
  }

  if (j === 2 && k !== 12) {
    return 'nd';
  }

  if (j === 3 && k !== 13) {
    return 'rd';
  }

  return 'th';
}

const generateInviteCode = () => {
  var result = '';
  let chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (var i = 5; i > 0; --i) result += chars[Math.floor(Math.random() * chars.length)];
  return result;
}
const createDocument = async (collectionname, payload) => {
  const docRes = await addDoc(collection(db, collectionname), payload);
  return docRes;
}
const getLeagueEventUserPicks = async (leagueid, eventid) => {
  const userid = auth.currentUser.uid;
  const q = query(collection(db, "picks"), where("leagueId", "==", leagueid), where("eventId", "==", eventid), where("userid", "==", userid));
  const querySnapshot = await getDocs(q);
  let filteredPicks = [];
  for (var i in querySnapshot.docs) {
    let surferDetails = await getSurferDetails(querySnapshot.docs[i].data().surferId);
    filteredPicks.push({ pickId: querySnapshot.docs[i].id, ...querySnapshot.docs[i].data(), surferDetails });
  }
  return filteredPicks;
}
const getLeagueEventLeagueManagerPicks = async (leagueid, eventid, managerId) => {
  const q = query(collection(db, "picks"), where("leagueId", "==", leagueid), where("eventId", "==", eventid), where("userid", "==", managerId));
  const querySnapshot = await getDocs(q);
  let filteredPicks = [];
  for (var i in querySnapshot.docs) {
    let surferDetails = await getSurferDetails(querySnapshot.docs[i].data().surferId);
    filteredPicks.push({ pickId: querySnapshot.docs[i].id, ...querySnapshot.docs[i].data(), surferDetails });
  }
  return filteredPicks;
}
const mapDoc = (doc) => ({ ...doc.data(), id: doc.id });

const getDocuments = async (collectionname, whereClauses) => {
  const whereConstraints = whereClauses?.map((w) => where(...w)) ?? [];
  const q = query(collection(db, collectionname), ...whereConstraints)
  const snapshot = await getDocs(q);
  const docs = [];
  snapshot.forEach((doc) => {
    docs.push({ id: doc.id, ...doc.data() });
  });
  return docs;
}

const getLeagueUserTopFivePicks = async (leagueid) => {
  const userid = auth.currentUser.uid;
  const q = query(collection(db, "topfivepicks"), where("leagueId", "==", leagueid), where("userid", "==", userid));
  const querySnapshot = await getDocs(q);
  let filteredPicks = [];
  for (var i in querySnapshot.docs) {
    let surferDetails = await getSurferDetails(querySnapshot.docs[i].data().surferId);
    filteredPicks.push({ pickId: querySnapshot.docs[i].id, ...querySnapshot.docs[i].data(), surferDetails });
  }
  return filteredPicks;
}
//updateUserPick(leagueid,eventid,item.id,pickgender,box);
const updateUserPick = async (leagueId, eventId, surferId, pickGender, box) => {
  //get logged in userid 
  const userid = auth.currentUser.uid;
  //create a document in picks collection
  const pick = {
    userid, leagueId, eventId, surferId, pickGender, box
  }
  const docRes = await createDocument('picks', pick);
  return docRes;

}

const closeRegistration = async (leagueId) => {
  //update league registrationStatus to false
  await updateDocument('leagues', leagueId, { registrationStatus: 'closed' });
}

const updateUserTopFivePick = async (leagueId, pickGender, surferId, box) => {
  //get logged in userid 
  const userid = auth.currentUser.uid;
  //create a document in picks collection
  const pick = {
    userid, leagueId, surferId, pickGender, box
  }
  const docRes = await createDocument('topfivepicks', pick);
  return docRes;
}
const removeUserPick = async (pickId) => {
  //remove document from picks collection
  const docRes = await deleteDoc(doc(db, "picks", pickId));

  return docRes;
}
const removeTopFivePick = async (pickId) => {
  //remove document from picks collection
  const docRes = await deleteDoc(doc(db, "topfivepicks", pickId));

  return docRes;
}
const getSurferDetails = async (surferid) => {
  const q = query(collection(db, "athletes"), where("__name__", "==", surferid));
  const querySnapshot = await getDocs(q);
  return { surferId: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
}
const getLeaguesWithName = async (leaguename) => {
  const q = query(collection(db, "leagues"), where("name", "==", leaguename));
  const querySnapshot = await getDocs(q);
  let filteredLeagues = [];
  for (var i in querySnapshot.docs) {
    filteredLeagues.push(querySnapshot.docs[i]);
  }
  return filteredLeagues;
}
const getLeagueDetails = async (leagueid) => {
  const q = query(collection(db, "leagues"), where("__name__", "==", leagueid));
  const querySnapshot = await getDocs(q);
  let { code, commissoner, leaguePicture, name, sport, registrationStatus } = querySnapshot.docs[0].data();
  return { code, commissoner, leaguePicture, name, sport, registrationStatus };
}
const getUserLeagues = async (userid) => {
  const q = query(collection(db, "leaguemanager"), where("user", "==", userid));
  const querySnapshot = await getDocs(q);
  let filteredLeagues = [];
  //we have to loop and get league details and add it to the filteredleagues.
  for (var i in querySnapshot.docs) {
    let { league } = querySnapshot.docs[i].data();
    let leagueDetails = await getLeagueDetails(league);
    filteredLeagues.push({ leagueId: league, ...leagueDetails });
  }
  return filteredLeagues;
}
const getUserDetails = async (userid) => {
  const q = query(collection(db, "users"), where("__name__", "==", userid));
  const querySnapshot = await getDocs(q);
  return { ...querySnapshot.docs[0].data() };
}
const getLeagueManagers = async (leagueid) => {
  const q = query(collection(db, "leaguemanager"), where("league", "==", leagueid));
  const querySnapshot = await getDocs(q);
  let leagueManagers = [];
  //we have to loop and get league details and add it to the filteredleagues.
  for (var i in querySnapshot.docs) {
    let leagueManagerDetails = querySnapshot.docs[i].data();
    const { name, profilePic } = await getUserDetails(leagueManagerDetails.user);
    leagueManagerDetails.managerName = name;
    leagueManagerDetails.profilePic = profilePic;
    leagueManagers.push({ leagueManagerId: querySnapshot.docs[i].id, ...leagueManagerDetails });
  }
  return leagueManagers;
}
const getLeagueByInviteCode = async (leagueinvitecode) => {
  const q = query(collection(db, "leagues"), where("code", "==", leagueinvitecode));
  const querySnapshot = await getDocs(q);
  if (querySnapshot.docs.length) {
    return { leagueId: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
  }
  else {
    return {};
  }
}
async function updateDocument(collectionname, docid, payload) {
  //get current document by id 
  const currentDoc = await getDoc(doc(db, collectionname, docid));
  const newPayload = { ...currentDoc.data(), ...payload };
  const res = await setDoc(doc(db, collectionname, docid), newPayload);
  return res;
}
const asyncCreate = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, value)
  } catch (e) {
    // saving error
  }
}
const asyncGet = async (key) => {
  try {
    const value = await AsyncStorage.getItem(key)
    if (value !== null) {
      return value
    }
  } catch (e) {
    // error reading value
    return null;
  }
}
async function isTopFiveModalPreviouslyShown() {
  //get value of topFiveWasPreviouslyShown from async storage
  const isShown = await asyncGet('topFiveModalWasShown');
  return isShown && isShown == 'true' ? 'true' : 'false';
}
const getCountryflagUrl = (countries, country) => {
  //get flag url from countries based on country
  for (let i = 0; i < countries.length; i++) {
    if (countries[i].tricode == country) {
      return countries[i].flag;
    }
  }
};

/**
 * Retrieves all events within a specified season.
 * If no season is provided, the current year is used.
 *
 * @param {number} [season] - The year of the season.
 * @returns {Promise<Array<Object>>} - A promise that resolves to an array of event objects.
 */
const getEvents = async (season) => {
  season = season ?? new Date().getFullYear();

  const startDate = new Date();
  startDate.setFullYear(season);
  startDate.setMonth(0);
  startDate.setDate(1);
  const endDate = new Date();
  endDate.setFullYear(season);
  endDate.setMonth(11);
  endDate.setDate(31);

  console.log('Getting all events from', startDate, 'to', endDate);
  const q = query(collection(db, "events"), where("startDate", ">=", startDate), where("startDate", "<=", endDate));
  const querySnapshot = await getDocs(q);
  let filteredEvents = [];
  for (var i in querySnapshot.docs) {
    filteredEvents.push({ id: querySnapshot.docs[i].id, ...querySnapshot.docs[i].data() });
  }
  return filteredEvents;
}

const getAllSurfers = async () => {
  const q = query(collection(db, "athletes"));
  const querySnapshot = await getDocs(q);
  let surfers = [];
  for (var i in querySnapshot.docs) {
    surfers.push({ id: querySnapshot.docs[i].id, ...querySnapshot.docs[i].data() });
  }
  return surfers;
}

const getCountries = async (eventid) => {
  const q = query(collection(db, "countries"));
  const querySnapshot = await getDocs(q);
  let filteredCountries = [];
  for (var i in querySnapshot.docs) {
    filteredCountries.push({ id: querySnapshot.docs[i].id, ...querySnapshot.docs[i].data() });
  }
  return filteredCountries;
}
const getDocument = async (collectionName, path) => {
  const segments = typeof path === 'string' ? [path] : path;
  const docRef = doc(db, collectionName, ...segments);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  } else {
    return null;
  }
}
export { getAllSurfers, getDocument, closeRegistration, getDocuments, getDocumentsDict, getEvents, getSportId, generateInviteCode, createDocument, getCountryflagUrl, getUserDetails, getLeaguesWithName, getUserLeagues, getLeagueManagers, getLeagueByInviteCode, updateDocument, isTopFiveModalPreviouslyShown, asyncCreate, asyncGet, getCountries, updateUserPick, getLeagueEventUserPicks, getSurferDetails, removeTopFivePick, removeUserPick, updateUserTopFivePick, getLeagueUserTopFivePicks, getLeagueEventLeagueManagerPicks, getLeagueEventResults };