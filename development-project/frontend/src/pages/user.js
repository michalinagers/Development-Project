import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function UserProfile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:5000/users/${id}`)
      .then(res => res.json())
      .then(data => {
        setUser(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (!user.user_id) return <p>User not found</p>; //backend "User not found"

  return (
    <div>
      <h2>{user.user_fname} {user.user_mname} {user.user_lname}</h2>
      <p>Email: {user.user_email}</p>
      <p>Phone: {user.user_phone}</p>
      <p>Date of Birth: {user.user_dob}</p>
    </div>
  );
}

export default UserProfile;
