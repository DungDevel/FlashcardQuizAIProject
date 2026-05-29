import React, { useState, useCallback, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { Spinner, Books, WarningCircle, Plus, Trash } from "phosphor-react";
import { flashcardService } from "../../services/flashcard.service";
import "./StudyPage.css";

export default function StudyPage() {
  const navigate = Navigate();
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState({
    show: false,
    id: null,
    name: "",
  });

  const userId = localStorage.getItem("user_id");
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await flashcardService.getDecks();
      const deckData = res.data || res || [];
      setDecks(deckData.map((d) => ({ ...d, card_count: null })));
      setLoading(false);
      const enrichedDeck = await Promise.all(
        deckData.map(async (deck) => {
          try {
            const deckId = deck.id || deck.deck_id;
            const resCard = await flashcardService.getFlashcardsByDeck(deckId);
            return { ...deck, card_count: resCard.length || 0 };
          } catch (error) {
            return { ...deck, card_count: 0 };
          }
        }),
      );
    } catch (error) {
      console.error("Failed error Deck", error);
    }
  }, []);

  useEffect(() => {
    if (!userId) return navigate("/login");
    loadData();
  }, [navigate, userId, loadData]);

  const handleCreateDeck = async () => {
    if (!name.trim()) return;

    try {
      const res = await flashcardService.createDeck(name, description);
      if (res.data?.deck_id || res.deck_id) {
        setOpenModal(false);
        setName("");
        setDescription("");
        loadData();
      }
    } catch (error) {
      console.error('Failed Create Deck',error);
    }
  };

  const handleDelete = (e,deck)=>{
    e.stopPropagation();
    setDeleteConfirm({
      show:true,
      id:deck.id||deck.deck_id,
      name:deck.name
    })
  }

  const hanleExecuteDelete = async()=>{
    try {
        const deleteID = await flashcardService.deleteDeck(deleteConfirm.id);

        setDecks((prev)=>prev.filter((d)=>(d.id||d.deck_id)!==deleteID))
    } catch (error) {
      console.error('Error Delete',error)
    }finally{
      setDeleteConfirm({
        show:false,
        id:null,
        name:''
      })
    }
  }

  return (

    <div className="topic-card-pro">
      {
        decks.map((deck)=>{
          <div className="card-content" 
          key={deck.id}
          onClick={()=>navigate(`/flashcard/${deck.id||deck.deck_id}`)}
          >
            <h3>{deck.name}</h3>
            <p>are you delete {deck.name}</p>
            <div className="card-footer">
              <span>{d.card_count===null?'...':`${deck.card_count} cards`}</span>
              <div className="" onClick={(e)=>handleDelete(e,d)}>
                <Trash size={20} />
              </div>
            </div>
          </div>
        })
      }
    </div>
  )
}
