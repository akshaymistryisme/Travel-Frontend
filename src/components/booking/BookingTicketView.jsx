import React, { useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  Printer,
  Download,
  CheckCircle2,
  Bus,
  MapPin,
  Calendar,
  Clock,
  User,
  Phone,
  CreditCard,
  ShieldCheck,
  QrCode,
} from 'lucide-react';

export const BookingTicketView = ({ booking }) => {
  const ticketRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!ticketRef.current) return;
    setDownloading(true);

    try {
      const element = ticketRef.current;
      const opt = {
        margin: [10, 10, 10, 10],
        filename: `Ticket-${booking.bookingNumber}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };

      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error('PDF Generation Error:', err);
      // Fallback to browser print/save as PDF
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  const isPaid = booking.paymentStatus === 'paid';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          <span className="text-sm font-semibold text-gray-900">Official E-Ticket & Journey Voucher</span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5">
            <Printer className="h-4 w-4" /> Print Ticket
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={downloading}
            onClick={handleDownloadPDF}
            className="gap-1.5 bg-blue-600 hover:bg-blue-700"
          >
            <Download className="h-4 w-4" /> Download PDF Ticket
          </Button>
        </div>
      </div>

      {/* Ticket Body Container (Target for PDF rendering) */}
      <div
        ref={ticketRef}
        className="bg-white rounded-3xl border border-gray-200 shadow-lg overflow-hidden print:shadow-none print:border-none print:m-0"
      >
        {/* Ticket Header Banner */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6 sm:p-8 flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Bus className="h-7 w-7 text-blue-300" />
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight">Travelia Tour Operations</span>
            </div>
            <p className="text-xs text-blue-200">Official E-Ticket & Passenger Journey Voucher</p>
          </div>
          <div className="text-right bg-white/10 px-4 py-2 rounded-xl border border-white/20 backdrop-blur-xs">
            <span className="text-[10px] uppercase text-blue-200 block font-semibold">Booking Reference</span>
            <span className="text-xl sm:text-2xl font-mono font-bold text-white tracking-wider">
              {booking.bookingNumber}
            </span>
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-blue-50/70 border-b border-gray-200 px-6 py-3 flex flex-wrap justify-between items-center gap-2 text-xs font-medium">
          <div className="flex items-center gap-2">
            <span className="text-gray-500">Booking Status:</span>
            <Badge variant={booking.bookingStatus === 'confirmed' ? 'success' : 'warning'}>
              {booking.bookingStatus ? booking.bookingStatus.toUpperCase() : 'CONFIRMED'}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500">Payment Status:</span>
            <Badge variant={isPaid ? 'success' : 'danger'}>
              {booking.paymentStatus ? booking.paymentStatus.toUpperCase() : 'PENDING'}
            </Badge>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Tour / Schedule Information */}
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tour Details</h4>
            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200/80 space-y-3">
              <h3 className="text-lg font-bold text-gray-900">
                {booking.tour ? booking.tour.tourName : 'Custom Tour Package'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                  <span>Pickup Point: <strong className="text-gray-900">{booking.pickupPoint || 'Vadodara'}</strong></span>
                </div>
                {booking.schedule && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="h-4 w-4 text-blue-500 shrink-0" />
                    <span>
                      Departure:{' '}
                      <strong className="text-gray-900">
                        {new Date(booking.schedule.departureDate).toLocaleDateString()} at {booking.schedule.departureTime}
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Passenger & Seats Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200/80 space-y-2">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <User className="h-4 w-4 text-gray-500" /> Primary Customer
              </h4>
              <p className="text-sm font-semibold text-gray-900">{booking.customer ? booking.customer.fullName : 'Guest Customer'}</p>
              <p className="text-xs text-gray-600 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-gray-400" /> +91 {booking.customer ? booking.customer.phone : 'N/A'}
              </p>
            </div>

            <div className="bg-blue-50/50 rounded-2xl p-5 border border-blue-100 space-y-2">
              <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-2">Assigned Bus Seats</h4>
              <div className="flex flex-wrap gap-2">
                {booking.seats && booking.seats.length > 0 ? (
                  booking.seats.map((seat, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-3.5 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-mono font-bold shadow-2xs"
                    >
                      Seat {seat}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-gray-500">Unassigned</span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">Total Seats: {booking.seats ? booking.seats.length : 1}</p>
            </div>
          </div>

          {/* Passenger Manifest Table */}
          {booking.passengers && booking.passengers.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Passenger Manifest</h4>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      <th className="p-3">#</th>
                      <th className="p-3">Passenger Name</th>
                      <th className="p-3">Seat Number</th>
                      <th className="p-3">Gender / Age</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 font-medium">
                    {booking.passengers.map((p, idx) => (
                      <tr key={idx}>
                        <td className="p-3 text-gray-400">{idx + 1}</td>
                        <td className="p-3 font-semibold text-gray-900">{p.fullName}</td>
                        <td className="p-3 text-blue-600 font-mono font-bold">{p.seatNumber || 'N/A'}</td>
                        <td className="p-3 text-gray-600">{p.gender || '-'} / {p.age || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Footer Payment Summary */}
          <div className="border-t border-gray-100 pt-4 flex flex-wrap justify-between items-end gap-4">
            <div className="space-y-1">
              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                Verified Travelia E-Ticket Voucher
              </p>
              <p className="text-[11px] text-gray-400">Please present this digital PDF or printed voucher at boarding.</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-right min-w-[220px]">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Total Amount:</span>
                <span className="font-semibold text-gray-800">₹{booking.totalAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-emerald-700 mb-1">
                <span>Paid Amount:</span>
                <span className="font-semibold">₹{booking.paidAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-gray-200 pt-1 text-gray-900">
                <span>Balance Due:</span>
                <span className={booking.balanceAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}>
                  ₹{booking.balanceAmount?.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
