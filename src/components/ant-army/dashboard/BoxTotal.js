import React from 'react';
import { Row, Col, Card, CardBody } from 'reactstrap'
import { toFixed } from '../../../util/helpper';

export default function DashboardTotal({ data }) {

    return ( <Row style={{ marginBottom: '20px' }} className='g-4'>
        <Col xs="6" sm="6" md="6" lg="3" xl="3">
            <BoxTotal 
                label="คำสั่งซื้อทั้งหมด"
                count={data?.stat_summary?.totalpurchasecount || 0}
                value={data?.stat_summary?.totalpurchaseamount || 0}
                bgColor='#276CBB'
            />
        </Col>
        <Col xs="6" sm="6" md="6" lg="3" xl="3">
            <BoxTotal 
                label="คำสั่งซื้อที่สำเร็จ"
                count={data?.stat_summary?.totalsuccesscount || 0}
                value={data?.stat_summary?.totalsuccessamount || 0}
                bgColor='#04b743'
            />
        </Col>
        <Col xs="6" sm="6" md="6" lg="3" xl="3">
            <BoxTotal 
                label="คำสั่งซื้อจาก Shopee"
                count={(data?.stat_summary_by_channel || []).find((f) => (f?.channel || '').toLowerCase() === "shopee")?.count || 0}
                value={(data?.stat_summary_by_channel || []).find((f) => (f?.channel || '').toLowerCase() === "shopee")?.amount || 0}
                bgColor='#FB2D63'
            />
        </Col>
        <Col xs="6" sm="6" md="6" lg="3" xl="3">
            <BoxTotal 
                label="คำสั่งซื้อจาก TIKTOK"
                count={(data?.stat_summary_by_channel || []).find((f) => (f?.channel || '').toLowerCase() === "tiktok")?.count || 0}
                value={(data?.stat_summary_by_channel || []).find((f) => (f?.channel || '').toLowerCase() === "tiktok")?.amount || 0}
                bgColor='#042B50'
            />
        </Col>
    </Row>
    )
}

function BoxTotal({ label = "", text = 'จำนวนคำสั่งซื้อ', text2 = "ยอดขาย", count = 0, value = 0, bgColor = '#000000' }) {
    return (
         <Card style={{ background: bgColor, color: 'white', paddingBottom: '10px' }}>
            <CardBody className='box-card2'>
                <div style={{ minHeight: '30px', borderBottom: '1px solid white' }}>
                    <h5 style={{ fontWeight: 500 }}>{label}</h5>
                </div>

                <p style={{ fontSize: 14, marginTop: '10px', textAlign: 'left', marginBottom: '4px' }}>{text}</p>
                <h3 style={{ fontWeight: 600 }}>{toFixed(count)}</h3>

                <p style={{ fontSize: 14, marginTop: '10px', textAlign: 'left', marginBottom: '4px' }}>{text2}</p>
                <h3 style={{ fontWeight: 600 }}>{toFixed(value, 2)}</h3>
            </CardBody>
        </Card>
    )
}
