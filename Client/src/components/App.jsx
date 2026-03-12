import React, { useEffect, useState } from "react";
import axios from "axios";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
import { API_URL } from "./assets/api";


const App = () => {

    const [description, setDescription] = useState("");
    const [todos, setTodos] = useState([]);
    const [editingTodo, setEditingTodo] = useState(null);
    const [editedText, setEditedText] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (event) => {
        setDescription(event.target.value);
    }

    const getTodo = async () => {
        try {
            setLoading(true);
            setError(null)
            const res = await axios.get(`${API_URL}/api/todos`);
            setTodos(res.data);
            console.log(res.data);
        } catch (err) {
            console.error(err.message);
            setError("Failed to fetch Todos")
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getTodo();
    }, []);

    const onSubmit = async (event) => {
        event.preventDefault();
        if(!description.trim()) return; 
        try {
            setError(null);
            const res = await axios.post(`${API_URL}/api/todos`, {
                description, completed: false
            });
            setTodos([...todos, res.data]);
            setDescription("");
        } catch (err) {
            console.error(err.message);
            setError("Failed to add tod , Please try again")
        }
    }

    const saveEdit = async (id) => {
        try {
            setError(null);

            const currentTodo = todos.find((todo) => todo.id === id);
            const trimText = editedText.trim();
            if(currentTodo.description === trimText) {
                setEditingTodo(null);
                setEditedText("");
                return;
            }

            await axios.put(`${API_URL}/api/todos/${id}`, {
                description: editedText
            })
            setEditingTodo(null);
            setEditedText("");
            setTodos(todos.map((todo) => todo.id === id ? {...todo, description: editedText, completed: false} : todo));
        } catch (err) {
            console.error(err.message);
            setError("Failed to update todo , Please try again")
        }
    }

    const deleteTodo = async (id) => {
        try {
            setError(null);
            await axios.delete(`${API_URL}/api/todos/${id}`);
            getTodo();
        } catch (err) {
            console.error(err.message);
            setError("Failed to delete todo , Please try again");
        }
    }
    
    const toggleCompleted = async (id) => {
        try {
            setError(null);
            const todo = todos.find((todo) => todo.id === id);
            await axios.put(`${API_URL}/api/todos/${id}`, {
                description : todo.description,
                completed: !todo.completed
            })
            setTodos(todos.map((todo) => todo.id === id ? {...todo, completed: !todo.completed} : todo));
        } catch (err) {
            console.error(err.message);
            setError("Failed to update todo , Please try again")
        }
    }

    return <div className="min-h-screen p-4 bg-gray-800 flex justify-center items-center">
        <div className="bg-gray-50 rounded-4xl w-full shadow-2xl max-w-lg p-5">
            <h1 className="text-4xl text-gray-800 font-bold text-center mb-5">Your Todo App</h1>
             {error && (
                <div className="text-red-700 p-3 mb-2">
                    {error}
                </div>
             )}

            <form onSubmit={onSubmit} className="flex items-center gap-2  p-2">
                <input
                    className="w-full flex-1 outline-none px-3 py-2 text-gray-700 font-bold placeholder-gray-500 border-b shadow-2xl"
                    type="text" value={description}
                    onChange={handleChange}
                    placeholder="What needs to be done"
                    required
                />
                <button className="bg-gray-700 p-2 rounded-md font-medium text-white hover:bg-gray-800 shadow-2xl">
                    Add task
                </button>
            </form>

            <div className="flex flex-col gap-x-4 gap-y-2 mt-5">
                {loading? (
                    <div className="flex justify-center items-center"><p className="text-gray-700 font-extrabold">Loading...</p></div>
                ) :todos.length === 0 ? (
                    <p className="text-gray-600">No task available , Add a new Task!</p>
                ) : (
                    <ul>
                        {todos.map((todo) => (

                            <div key={todo.id} className="pb-4">
                                {editingTodo === todo.id ? (
                                    <div className="flex justify-center items-center gap-x-4 mb-2">
                                        <input
                                            className="w-full flex-2 outline-none px-3 py-2 text-gray-700 font-bold placeholder-gray-500 border-b shadow-2xl"
                                            type="text" value={editedText}
                                            onChange={(e) => setEditedText(e.target.value)}
                                        />
                                        <button onClick={() => saveEdit(todo.id)}
                                        className="bg-green-500 p-2 rounded-md font-medium text-white hover:bg-green-600 shadow-2xl mt-2">
                                            <CheckIcon fontSize="small" />
                                        </button>
                                        <button onClick={() => setEditingTodo(null)}
                                          className=" bg-gray-500 p-2 rounded-md font-medium text-white hover:bg-gray-600 shadow-2xl mt-2">
                                            <ClearIcon fontSize="small" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-x-4 mb-2 overflow-hidden">
                                            <button onClick={() => toggleCompleted(todo.id)}
                                            className={`flex-shrink-0 h-6 w-6 border-2 rounded-full flex items-center justify-center ${todo.completed ? 'bg-green-500 border-green-600 text-white' : 'bg-gray-300 hover:border-gray-500'}`}>
                                                {todo.completed ? <CheckIcon fontSize="small" /> : null}
                                            </button>
                                            <span>{todo.description}</span>
                                            
                                        </div>
                                        <div className="flex gap-x-2 ">
                                                <button onClick={() => { setEditingTodo(todo.id); setEditedText(todo.description); }} className="p-2 text-blue-500 hover:text-blue-700 rounded-lg hover:bg-blue-100 duration-200">
                                                    <EditIcon fontSize="small" />
                                                </button>
                                                <button onClick={() => deleteTodo(todo.id)}
                                                 className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-100 duration-200">
                                                    <DeleteIcon fontSize="small" />
                                                </button>
                                            </div>
                                    </div>
                                )}

                            </div>
                        ))}
                    </ul>
                )}
            </div>

        </div>
    </div>
}

export default App;