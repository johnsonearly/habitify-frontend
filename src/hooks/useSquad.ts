import {  useEffect, useState } from "react";

import type {
 HabitSquad,
 FeedActivity,
 SquadOverviewMember,
 LeaderboardMember

  
} from "../types";


export const useSquad= () => {
    const [squad, setSquad] = useState<HabitSquad[]>([]);
    const[activities, setActvities] = useState<FeedActivity[]>([])
    const [members, setMembers] = useState<SquadOverviewMember[]>([])
    const [leaderboard, setLeaderboard] =  useState<LeaderboardMember[]>([])
    

  

   useEffect(() => {
    loadSquad();
    loadActivities();
    loadMembers();
    loadLeaderboard();;
  }, []);

  const loadActivities = () =>{
    setActvities([
      
  {
    id: "1",
    memberName: "Ayo",
    initials: "AK",
    title: "completed day 14 ",
    subtitle: "14-day streak",
    time: "2 hours ago",
    type: "streak",
  },
  {
    id: "2",
    memberName: "You",
    initials: "ME",
    title: "checked in — day 14 done",
    subtitle: "",
    time: "3 hours ago",
    type: "checkin",
  },
  {
    id: "3",
    memberName: "Joke",
    initials: "JK",
    title: 'unlocked "7-day reader" badge',
    subtitle: "",
    time: "4 hours ago",
    type: "badge",
  },
  {
    id: "4",
    memberName: "Ayo",
    initials: "AK",
    title: "moved to Phase 2",
    subtitle: "",
    time: "Yesterday",
    type: "promotion",
  },
])}
  
 const loadSquad = () => { 
    
    setSquad([
  {
    id: "1",
    habitName: "Reading",
    inviteCode: "RDG-4A2F",

    members: [
      {
        id: "1",
        name: "Ayo K.",
        initials: "AK",
        streak: 14,
        checkedIn: true,
      },
      {
        id: "2",
        name: "John",
        initials: "ME",
        streak: 14,
        checkedIn: true,
        isCurrentUser: true,
      },
      {
        id: "3",
        name: "Joke O.",
        initials: "JK",
        streak: 7,
        checkedIn: true,
      },
      {
        id: "4",
        name: "Temi M.",
        initials: "TM",
        streak: 5,
        checkedIn: false,
      },
    ],
  },

  {
    id: "2",
    habitName: "Gym",
    inviteCode: "GYM-91A3",

    members: [
      // gym squad members...
    ],
  },

  {
    id: "3",
    habitName: "Coding",
    inviteCode: "COD-882H",

    members: [
      // coding squad members...
    ],
  },
])}

const loadLeaderboard = () =>{
  setLeaderboard([

     {
    id: "1",
    rank: 1,
    name: "Ayo K.",
    initials: "AK",
    streak: 21,
    points: 580,
  },
  {
    id: "2",
    rank: 2,
    name: "You",
    initials: "ME",
    streak: 18,
    points: 545,
    isCurrentUser: true,
  },
  {
    id: "3",
    rank: 3,
    name: "Joke O.",
    initials: "JO",
    streak: 15,
    points: 490,
  },
  {
    id: "4",
    rank: 4,
    name: "Temi M.",
    initials: "TM",
    streak: 12,
    points: 430,
  },

  ])
}


const loadMembers = () => {
  setMembers([
    {
      id: "1",
      name: "Ayo K.",
      currentDay: 18,
      totalDays: 20, // 90%
    },
    {
      id: "2",
      name: "You",
      currentDay: 14,
      totalDays: 18, // ~78%
      isCurrentUser: true,
    },
    {
      id: "3",
      name: "Joke O.",
      currentDay: 10,
      totalDays: 18, // ~56%
    },
    {
      id: "4",
      name: "Temi M.",
      currentDay: 7,
      totalDays: 15, // ~47%
    },
  ]);
};

return {
    squad,
    activities,
    members,
    leaderboard
  };

}