import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Form, Button, Card } from "react-bootstrap";
import type { AgoraVideoState } from "../models/Video";

const Lobby: React.FC = () => {
  const [channelName, setChannelName] = useState<string>("");
  const [userId, setUserId] = useState<number>();
  const [name, setName] = useState<string>("");
  const navigate = useNavigate();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim() || !userId) return;

    const states: AgoraVideoState = {
      userId: userId,
      name: name,
    };

    navigate(`/videoRoom/${encodeURIComponent(channelName)}`, {
      state: states,
    });
  };

  return (
    <Container
      fluid
      className="d-flex justify-content-center align-items-center vh-100 bg-light"
    >
      <Row>
        <Col>
          <Card className="shadow-lg rounded-4 p-4" style={{ width: "400px" }}>
            <Card.Body>
              <h3 className="text-center mb-4 fw-bold text-primary">
                🎥 Join a Video Room
              </h3>

              <Form onSubmit={onSubmit}>
                <Form.Group className="mb-3" controlId="channelName">
                  <Form.Label>Channel Name</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter channel name"
                    value={channelName}
                    onChange={(e) => setChannelName(e.target.value)}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="userId">
                  <Form.Label>User ID</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="Enter your ID"
                    value={userId || ""}
                    onChange={(e) => setUserId(Number(e.target.value))}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="name">
                  <Form.Label>Display Name</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    required
                    onChange={(e) => setName(e.target.value)}
                  />
                </Form.Group>

                <div className="d-grid mt-4">
                  <Button variant="primary" type="submit" size="lg">
                    Join Room
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Lobby;
