import axios from "axios";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

function Preview() {

    const { id } = useParams();
    const [users, setUsers] = useState(null);

    useEffect(() => {
        axios.get(`http://localhost:5000/api/users/get/${id}`)
            .then(res => setUsers(res.data.data))
            .catch(err => console.log(err));
    }, [id]);

    const handleDownload = () => {
        const content = `
   User Preview
   ----------------------------
   Name: ${users.firstName} ${users.lastName}
   Email: ${users.email}
   City: ${users.city}
   State: ${users.state}
   Zip: ${users.zip}
    `;

        const blob = new Blob([content], { type: 'text/plain' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `${users.firstName}_details.txt`;
        link.click();
    }
    if (!users) {
        return <p>Loading...</p>
    }

    return (
<div className="max-w-lg mx-auto mt-10 p-8 rounded-2xl shadow-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 relative overflow-hidden">
    {/* Decorative background elements */}
    <div className="absolute inset-0 bg-white opacity-10 backdrop-blur-3xl"></div>
    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-20 rounded-full blur-3xl"></div>
    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-fuchsia-300 opacity-30 rounded-full blur-3xl"></div>
    
    {/* Content */}
    <div className="relative z-10">
        <h1 className="text-3xl font-bold mb-8 text-center text-white drop-shadow-lg">
            User Profile
        </h1>

        {users.photo && (
            <div className="flex justify-center mb-6">
                <img
                    src={`http://localhost:5000/${users.photo}`}
                    alt="User"
                    className="w-32 h-32 object-cover rounded-full ring-4 ring-white shadow-xl"
                />
            </div>
        )}

        <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-xl p-6 shadow-lg space-y-4">
            <div className="flex items-center space-x-3 pb-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium min-w-[80px]">Name:</span>
                <span className="text-gray-900 font-semibold">{users.firstName} {users.lastName}</span>
            </div>
            
            <div className="flex items-center space-x-3 pb-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium min-w-[80px]">Email:</span>
                <span className="text-gray-900">{users.email}</span>
            </div>
            
            <div className="flex items-center space-x-3 pb-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium min-w-[80px]">City:</span>
                <span className="text-gray-900">{users.city}</span>
            </div>
            
            <div className="flex items-center space-x-3 pb-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium min-w-[80px]">State:</span>
                <span className="text-gray-900">{users.state}</span>
            </div>
            
            <div className="flex items-center space-x-3">
                <span className="text-gray-600 font-medium min-w-[80px]">Zip:</span>
                <span className="text-gray-900">{users.zip}</span>
            </div>
        </div>

        <button
            onClick={handleDownload}
            className="bg-white text-purple-600 font-semibold px-6 py-3 rounded-xl mt-6 block mx-auto hover:bg-purple-50 hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
            Download User Info
        </button>
    </div>
</div>
    );
}

export default Preview;
