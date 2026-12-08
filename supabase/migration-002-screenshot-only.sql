-- Payment proof is now just a screenshot: reference and sender name become optional.
alter table payment_submissions alter column transaction_reference drop not null;
alter table payment_submissions alter column sender_name drop not null;
