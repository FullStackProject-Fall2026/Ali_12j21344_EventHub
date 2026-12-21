import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

import {
  Container,
  Row,
  Col,
  Nav,
  NavItem,
  NavLink,
  Card,
  CardBody,
  CardImg,
  Button,
  Spinner,
  Alert,
  Table
} from "reactstrap";

import Navbar from "../componts/navbar.jsx";
import MyAccountBar from "../componts/myAccountBar.jsx";

import "bootstrap/dist/css/bootstrap.min.css";
import "../../CSs/MyBookings.css";

import { CiLocationOn } from "react-icons/ci";
import { MdOutlineEventNote } from "react-icons/md";

import {
  getMyBookingsThunk,
  cancelBookingThunk,
} from "../../slice/BookingSlice.jsx";

import { formatDate, formatTime } from "../../data/events.js";

export default function MyBookings() {
  const dispatch = useDispatch();

  const { currentUser } = useSelector((state) => state.user);

  const { bookings, isLoading, isError, message } = useSelector(
    (state) => state.booking,
  );

  const [tab, setTab] = useState("Upcoming");
  const [selectedId, setSelectedId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  // Get user bookings
  useEffect(() => {
    if (currentUser.email) {
      dispatch(getMyBookingsThunk(currentUser.email));
    }
  }, [dispatch, currentUser.email]);

  // Current user's bookings
  const myBookings = bookings.filter((event) =>
    event.attendees?.includes(currentUser.email),
  );

  // Get booking status
  const getStatus = (event) => {
    const endDate = new Date(event.Date + "T" + event.TimeEnd);

    if (event.State == "Cancelled") {
      return "Cancelled";
    } else if (endDate <= new Date()) {
      return "Past";
    } else {
      return "Upcoming";
    }
  };

  // Count bookings
  const upcomingCount = myBookings.filter(
    (event) => getStatus(event) == "Upcoming",
  ).length;

  const pastCount = myBookings.filter(
    (event) => getStatus(event) == "Past",
  ).length;

  const cancelledCount = myBookings.filter(
    (event) => getStatus(event) == "Cancelled",
  ).length;

  // Filter bookings
  const filteredBookings = myBookings.filter(
    (event) => getStatus(event) == tab,
  );

  // Selected ticket
  const selected = filteredBookings.find((event) => event._id == selectedId);

  // Check cancellation availability
  const canCancel = (event) => {
    const startDate = new Date(event.Date + "T" + event.TimeStart);

    return event.State == "Approved" && startDate > new Date();
  };

  // Cancel booking
  const handleCancelBooking = async (event) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      setSuccessMessage("");

      const myResult = await dispatch(
        cancelBookingThunk({
          _id: event._id,
          email: currentUser.email,
        }),
      );

      if (myResult.payload?.message == "Booking Cancelled Successfully!") {
        setSuccessMessage("Booking Cancelled Successfully!");

        if (selectedId == event._id) {
          setSelectedId(null);
        }
      }
    }
  };

  // Check login
  if (!currentUser.email) {
    return <Navigate to="/Login" replace />;
  }

  return (
    <Container fluid className="p-0">
      {/* Navbar */}
      <Row className="g-0">
        <Col>
          <Navbar />
        </Col>
      </Row>

      <Row className="g-0 bookings-page">
        {/* My Account Sidebar */}
        <Col md="2" className="account-sidebar">
          <MyAccountBar />
        </Col>

        {/* My Bookings */}
        <Col md="7" className="bookings-content p-4">
          <h3 className="fw-bold mb-3">My Bookings</h3>

          {/* Tabs */}
          <Nav className="booking-tabs mb-4">
            <NavItem>
              <NavLink
                href="#"
                className={tab == "Upcoming" ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  setTab("Upcoming");
                  setSelectedId(null);
                  setSuccessMessage("");
                }}
              >
                Upcoming ({upcomingCount})
              </NavLink>
            </NavItem>

            <NavItem>
              <NavLink
                href="#"
                className={tab == "Past" ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  setTab("Past");
                  setSelectedId(null);
                  setSuccessMessage("");
                }}
              >
                Past ({pastCount})
              </NavLink>
            </NavItem>

            <NavItem>
              <NavLink
                href="#"
                className={tab == "Cancelled" ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  setTab("Cancelled");
                  setSelectedId(null);
                  setSuccessMessage("");
                }}
              >
                Cancelled ({cancelledCount})
              </NavLink>
            </NavItem>
          </Nav>

          {/* Loading */}
          {isLoading && (
            <div className="text-center p-3">
              <Spinner />
            </div>
          )}

          {/* Error Message */}
          {isError && <Alert color="danger">{message}</Alert>}

          {/* Success Message */}
          {successMessage && !isError && (
            <Alert color="success">{successMessage}</Alert>
          )}

          {/* Empty Bookings */}
          {!isLoading && !isError && filteredBookings.length == 0 && (
            <p className="text-muted text-center p-4">
              No {tab.toLowerCase()} bookings found.
            </p>
          )}

        <Table>
  <thead>
    <tr>
      <th>Image</th>
      <th>Title</th>
      <th>Location</th>
      <th>Time</th>
      <th>Date</th>
      <th>State</th>
    </tr>
  </thead>

  <tbody>
    {filteredBookings.map((val) => (
      <tr key={val._id}>

        <td className="booking-card border-0 mb-3">
          <img
            src={
              val.EventPic ||
              "https://placehold.co/300x200?text=Event"
            }
            alt={val.Title || "Event"}
            className="booking-image"
          />
        </td>

        <td>
          <h6 className="booking-title">
            {val.Title}
          </h6>
        </td>

        <td>
          <p className="booking-info">
            <CiLocationOn /> {val.Location}
          </p>
        </td>

        <td>
          <p className="booking-info">
            <MdOutlineEventNote size="12px" />
            {formatTime(val.TimeStart)}
          </p>
        </td>

        <td>
          {formatDate(val.Date)}
        </td>

        <td>
          {val.State === "Cancelled" && (
            <p className="text-danger small">
              Cancelled by organizer
            </p>
          )}

          {val.State === "Approved" && (
            <Button
              color="primary"
              size="sm"
              className="ticket-btn"
              onClick={() => setSelectedId(val._id)}
              disabled={isLoading}
            >
              View Ticket
            </Button>
          )}

          {canCancel(val) && (
            <Button
              color="danger"
              outline
              size="sm"
              className="cancel-btn"
              onClick={() => handleCancelBooking(val)}
              disabled={isLoading}
            >
              Cancel Booking
            </Button>
          )}
        </td>

      </tr>
    ))}
  </tbody>
</Table>


          {/* Support */}
          <p className="booking-support mt-4">
            Need help with your bookings? <a href="/support">Contact support</a>
          </p>
        </Col>

        {/* Ticket Section */}
        <Col md="3" className="p-4">
          <Card className="ticket-card border-0">
            <CardBody>
              <h5 className="mb-4">Your Booking</h5>

              {selected ? (
                <>
                  <div className="ticket-check">✓</div>

                  <p className="text-center ticket-id">
                    Event Reference: {selected._id}
                  </p>

                  <hr />

                  <h6 className="mb-3">{selected.Title}</h6>

                  <p className="ticket-info">
                    ▦ {formatDate(selected.Date)} ·{" "}
                    {formatTime(selected.TimeStart)}
                  </p>

                  <p className="ticket-info">
                    <CiLocationOn /> {selected.Location}
                  </p>

                  <p className="ticket-info mb-1">Ticket holder</p>

                  <h6 className="ticket-holder">{currentUser.fullname}</h6>

                  <p className="ticket-info">1 × General Admission · Free</p>

                  <p className="ticket-footer mt-3">
                    Present this Ticket at the venue.
                    <br />
                    Please arrive 15 minutes before the event.
                  </p>
                </>
              ) : (
                <p className="text-muted text-center">
                  Select a booking to view your ticket.
                </p>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
