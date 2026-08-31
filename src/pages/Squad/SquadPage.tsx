import SquadPageContent from "./SquadPageContent";
import { useSquad } from "../../hooks/useSquad";


export default function SquadPage(){
    const{
        squad,
        activities,
        members,
        leaderboard
    } = useSquad();

    return (
       
        <SquadPageContent squads={squad} activities={activities} member={members} leaderboard={leaderboard}/>
        
    )



}