import { createContext, useState } from "react";
import { DEFAULT_PET } from "@/constants/pets";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const [members, setMembers] = useState([]);
    const [items, setItems] = useState([]);
    const [assignments, setAssignments] = useState({});
    const [itemFunders, setItemFunders] = useState({});
    const [splitRatios, setSplitRatios] = useState({});
    const [total, setTotal] = useState(0);
    const [splitCompleted, setSplitCompleted] = useState(false);
    const [pet, setPet] = useState(DEFAULT_PET);

    return (
        <AppContext value={{members, setMembers, items, setItems, total, setTotal, assignments, setAssignments, itemFunders, setItemFunders, splitRatios, setSplitRatios, splitCompleted, setSplitCompleted, pet, setPet}}>
            {children}
        </AppContext>
    )
}