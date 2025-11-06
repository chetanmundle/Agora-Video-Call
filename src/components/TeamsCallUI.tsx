import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Button } from 'react-bootstrap';
import { Mic, MicOff, Video, Share2, MessageSquare, PhoneOff, ChevronLeft, ChevronRight } from 'lucide-react';

type User = {
  id: number;
  name: string;
  micOn: boolean;
};

const TeamsLikeUI: React.FC = () => {
  const [users] = useState<User[]>([
    { id: 1, name: 'Rupenjay Choudhary', micOn: true },
    { id: 2, name: 'Chetan Mundle', micOn: false },
    { id: 3, name: 'User 3', micOn: true },
    { id: 4, name: 'User 4', micOn: false },
    { id: 5, name: 'User 5', micOn: true },
    { id: 6, name: 'User 6', micOn: true },
    { id: 7, name: 'User 7', micOn: false }
  ]);

  const [page, setPage] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const usersPerPage = 6;
  const totalPages = Math.ceil(users.length / usersPerPage);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (time: number): string => {
    const mins = Math.floor(time / 60);
    const secs = time % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const displayedUsers = users.slice(page * usersPerPage, (page + 1) * usersPerPage);

  const getGridLayout = (count: number): string => {
    if (count === 1) return 'justify-content-center align-items-center';
    if (count === 2) return 'justify-content-around';
    if (count === 3) return 'row-cols-2 row-cols-md-2 justify-content-center';
    if (count === 4) return 'row-cols-2';
    if (count === 5) return 'row-cols-3 justify-content-center';
    if (count === 6) return 'row-cols-3';
    return 'row-cols-3';
  };

  return (
    <div className="bg-dark text-white vh-100 d-flex flex-column px-2 py-2">
      {/* Top bar */}
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div className="d-flex align-items-center gap-2">
          <Button variant="secondary" disabled={page === 0} onClick={() => setPage(p => p - 1)}><ChevronLeft /></Button>
          <Button variant="secondary" disabled={page === totalPages - 1} onClick={() => setPage(p => p + 1)}><ChevronRight /></Button>
          <div className="ms-3 text-light fw-bold">{formatTime(seconds)}</div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <Button variant="secondary"><Mic /></Button>
          <Button variant="secondary"><Video /></Button>
          <Button variant="secondary"><Share2 /></Button>
          <Button variant="secondary"><MessageSquare /></Button>
          <Button variant="danger"><PhoneOff /></Button>
        </div>
      </div>

      {/* Main grid */}
      <div className="flex-grow-1 d-flex flex-column justify-content-center">
        <div className={`row g-2 ${getGridLayout(displayedUsers.length)} mx-0`}>
          {displayedUsers.map((user) => (
            <div key={user.id} className="col d-flex justify-content-center">
              <div className="bg-secondary position-relative rounded-4 d-flex flex-column justify-content-center align-items-center" 
                   style={{ width: '100%', aspectRatio: '2 / 1', maxWidth: '500px', minHeight: '250px' }}>
                <div className="fs-1 fw-bold">{user.name.charAt(0)}</div>
                <div className="position-absolute bottom-0 start-0 m-2 d-flex align-items-center gap-2">
                  <span>{user.name}</span>
                  {user.micOn ? <Mic size={16} /> : <MicOff size={16} />}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamsLikeUI;
