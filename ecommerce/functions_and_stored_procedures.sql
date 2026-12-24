--
-- PostgreSQL database dump
--

\restrict aOEzbmoMex3blN08rp9FIfA9371kgbOhv19VWmkxJIEIumMVtwe8b1E7zYdx84x

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

-- Started on 2026-12-24 17:31:32

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 248 (class 1255 OID 178266)
-- Name: create_comment(integer, integer, integer, text); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.create_comment(IN v_review_id integer, IN v_parent_comment_id integer, IN v_member_id integer, IN v_text text)
    LANGUAGE plpgsql
    AS $$
BEGIN
	-- Check for null values (parent_comment_id can be null)
	IF v_review_id IS NULL OR v_member_id IS NULL OR v_text IS NULL THEN 
		RAISE EXCEPTION 'Review id, member id and text cannot be null';
	END IF;
	
	-- Check if text is empty 
	IF TRIM(v_text) = '' THEN 
		RAISE EXCEPTION 'Comment text cannot be empty';
	END IF;
	
	-- Check if review exists 
	IF NOT EXISTS (SELECT id FROM review WHERE id = v_review_id) THEN 
		RAISE EXCEPTION 'Review with review id (%) was not found', v_review_id;
	END IF;
	
	-- Check if member exists
	IF NOT EXISTS (SELECT id FROM member WHERE id = v_member_id) THEN 
		RAISE EXCEPTION 'Member with member id (%) was not found', v_member_id;
	END IF;
	
	IF v_parent_comment_id IS NULL THEN 
		-- Check if member is the creator of the review and is trying to make a top level comment 
		IF v_member_id = (SELECT member_id FROM review WHERE id = v_review_id) THEN 
			RAISE EXCEPTION 'Creator of the review cannot make a top level comment';
		END IF;
		
	-- Parent comment is not null 
	ELSE 
		-- Check if parent comment exists (if not null) 
		IF NOT EXISTS (SELECT id FROM comment WHERE id = v_parent_comment_id) THEN 
			RAISE EXCEPTION 'Parent comment with parent comment id (%) was not found', v_parent_comment_id;
		END IF;
	
		-- Check if parent comment belongs to the same review 
		IF NOT EXISTS (SELECT id FROM comment WHERE id = v_parent_comment_id AND review_id = v_review_id) THEN 
			RAISE EXCEPTION 'Parent comment with parent comment id (%) does not belong to review with review id (%)', 
				v_parent_comment_id, v_review_id;
		END IF;
		
	END IF;
	
	-- Create comment
	INSERT INTO comment (review_id, parent_comment_id, member_id, text)
	VALUES (v_review_id, v_parent_comment_id, v_member_id, v_text);

END;
$$;


--
-- TOC entry 250 (class 1255 OID 178262)
-- Name: create_review(integer, integer, integer, text); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.create_review(IN v_member_id integer, IN v_product_id integer, IN v_rating integer, IN v_text text)
    LANGUAGE plpgsql
    AS $$
BEGIN 
	-- Check for null values 
	IF v_member_id IS NULL OR v_product_id IS NULL OR v_rating IS NULL OR v_text IS NULL THEN 
		RAISE EXCEPTION 'Member_id, product_id, rating and text cannot be null';
	END IF;

	-- Check for empty text 
	IF TRIM(v_text) = '' THEN 
		RAISE EXCEPTION 'Review text cannot be empty';
	END IF;
	
	-- Check that the rating is between 1 and 5 (inclusive)
	IF v_rating < 1 OR v_rating > 5 THEN 
		RAISE EXCEPTION 'Rating can only be between 1 and 5 (inclusive)';
	END IF;

	-- Check if review already exists for this member and this product 
	IF EXISTS (SELECT id FROM review WHERE member_id = v_member_id AND product_id = v_product_id) THEN 
		RAISE EXCEPTION 'Review for this product by this member already exists';
	END IF;
	
	-- Check if member does not exist	
	PERFORM id FROM member WHERE id = v_member_id;
	
	IF NOT FOUND THEN 
		RAISE EXCEPTION 'Member with member id (%) not found', v_member_id;
	END IF;
	
	-- Check if product does not exist 
	IF NOT EXISTS (SELECT id FROM product WHERE id = v_product_id) THEN 
		RAISE EXCEPTION 'Product with product id (%) not found', v_product_id;
	END IF;
	
	-- Check if member has purchased the product 
	IF NOT EXISTS (SELECT member_id FROM sale_order so INNER JOIN sale_order_item soi 
		ON so.id = soi.sale_order_id WHERE member_id = v_member_id AND product_id = v_product_id AND status = 'COMPLETED') THEN 
		RAISE EXCEPTION 'Member with member id (%) has not purchased product with product id (%)', v_member_id, v_product_id;
	END IF;
	
	-- Insert new review 
	INSERT INTO review (member_id, product_id, rating, text)
	VALUES (v_member_id, v_product_id, v_rating, v_text);
END;
$$;


--
-- TOC entry 233 (class 1255 OID 178353)
-- Name: delete_comment(integer, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.delete_comment(IN v_comment_id integer, IN v_member_id integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
	-- Check for null values 
	IF v_comment_id IS NULL OR v_member_id IS NULL THEN 
		RAISE EXCEPTION 'Comment id and member id cannot be null';
	END IF;
	
	-- Check if comment exists 
	IF NOT EXISTS (SELECT id FROM comment WHERE id = v_comment_id) THEN 
		RAISE EXCEPTION 'Comment with comment id (%) not found', v_comment_id;
	END IF;
	
	-- Check if member exist 
	IF NOT EXISTS (SELECT id FROM member WHERE id = v_member_id) THEN 
		RAISE EXCEPTION 'Member with member id (%) not found', v_member_id;
	END IF;
	
	-- Check if comment belongs to member
	IF NOT EXISTS (SELECT id FROM comment WHERE id = v_comment_id AND member_id = v_member_id) THEN 
		RAISE EXCEPTION 'Comment with comment id (%) does not belong member with member id (%)', v_comment_id, v_member_id;
	END IF;
	
	-- Delete comment (Child comments are auto deleted (ON DELETE CASCADE))
	DELETE FROM comment 
	WHERE id = v_comment_id 
	AND member_id = v_member_id;

END;
$$;


--
-- TOC entry 247 (class 1255 OID 178264)
-- Name: delete_review(integer, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.delete_review(IN v_review_id integer, IN v_member_id integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
	-- Check for null values 
	IF v_review_id IS NULL OR v_member_id IS NULL THEN 
		RAISE EXCEPTION 'Review id and member id cannot be null';
	END IF; 
	
	-- Check if review exists 
	IF NOT EXISTS (SELECT id FROM review WHERE id = v_review_id) THEN 
		RAISE EXCEPTION 'Review with review id (%) not found', v_review_id;
	END IF;	
	
	-- Check if member exists 
	IF NOT EXISTS (SELECT id FROM member WHERE id = v_member_id) THEN 
		RAISE EXCEPTION 'Member with member id (%) not found', v_member_id;
	END IF;
	
	-- Check if review belongs to member 
	IF NOT EXISTS (SELECT id FROM review WHERE id = v_review_id AND member_id = v_member_id) THEN 
		RAISE EXCEPTION 'Member with member id (%) did not create review with review id (%)', v_member_id, v_review_id;
	END IF;
	
	-- Delete review (review comments auto delete (ON DELETE CASCADE)
	DELETE FROM review 
	WHERE id = v_review_id 	
	AND member_id = v_member_id;
	
END;
$$;


--
-- TOC entry 235 (class 1255 OID 178936)
-- Name: get_comments(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_comments() RETURNS TABLE(id integer, review_id integer, parent_comment_id integer, member_id integer, text text, username character varying)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY
    SELECT
        c.id,
        c.review_id,
        c.parent_comment_id,
        c.member_id,
        c.text,
        m.username
    FROM comment c
    INNER JOIN member m
        ON c.member_id = m.id;
END;
$$;


--
-- TOC entry 234 (class 1255 OID 178943)
-- Name: get_reviews(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_reviews(p_member_id integer) RETURNS TABLE(id integer, member_id integer, product_id integer, product_name character varying, rating integer, text text, last_updated timestamp without time zone)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY
    SELECT
        r.id,
        r.member_id,
        r.product_id,
        p.name AS product_name,
        r.rating,
        r.text,
        r.last_updated
    FROM review r
    INNER JOIN product p
        ON r.product_id = p.id
    WHERE r.member_id = p_member_id;
END;
$$;


--
-- TOC entry 251 (class 1255 OID 178937)
-- Name: get_sale_order_summary(character varying, date, date, date, date, character varying, integer, integer, character varying, character varying, character varying, character varying); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_sale_order_summary(filter_member_gender character varying DEFAULT NULL::character varying, filter_member_dob_start date DEFAULT NULL::date, filter_member_dob_end date DEFAULT NULL::date, filter_sale_order_datetime_start date DEFAULT NULL::date, filter_sale_order_datetime_end date DEFAULT NULL::date, filter_sale_order_status character varying DEFAULT NULL::character varying, filter_sale_order_item_quantity_min integer DEFAULT NULL::integer, filter_sale_order_item_quantity_max integer DEFAULT NULL::integer, filter_product_country character varying DEFAULT NULL::character varying, filter_product_product_type character varying DEFAULT NULL::character varying, sort_by character varying DEFAULT NULL::character varying, sort_order character varying DEFAULT 'ASC'::character varying) RETURNS TABLE(sale_order_id integer, order_datetime timestamp without time zone, username character varying, gender character, product_name character varying, product_type character varying, quantity numeric, unit_price numeric, total_amount numeric, status character varying, total_orders bigint, total_revenue numeric, num_customers bigint, avg_order_value numeric, top_product_quantity_sold numeric, age_group text, age_group_total_spending numeric)
    LANGUAGE plpgsql
    AS $$
BEGIN
	-- Check sorting option
	IF sort_by IS NOT NULL AND sort_by NOT IN (
		'order_date', 
		'total_amount', 
		'customer_name', 
		'status'
	) THEN 
		RAISE EXCEPTION 'Invalid sorting option: %', sort_by;
	END IF; 
	
	-- Check sorting order 
	IF sort_order IS NOT NULL AND UPPER(sort_order) NOT IN (
		'ASC', 
		'DESC'
	) THEN 
		RAISE EXCEPTION 'Invalid sorting order: %', sort_order;
	END IF; 
	
	-- Check gender filter 
	IF filter_member_gender IS NOT NULL AND filter_member_gender NOT IN (
		'M', 
		'F'
	) THEN 
		RAISE EXCEPTION 'Invalid filter_member_gender: %', filter_member_gender;
	END IF;
	
	-- Check order status filter 
	IF filter_sale_order_status IS NOT NULL AND filter_sale_order_status NOT IN (
		'COMPLETED', 
		'PACKING',
		'CANCELLED'
	) THEN 
		RAISE EXCEPTION 'Invalid filter_sale_order_status: %', filter_sale_order_status;
	END IF;
	
	-- Check sale order item quantity filter 
	IF filter_sale_order_item_quantity_min IS NOT NULL AND filter_sale_order_item_quantity_min <= 0 
		THEN RAISE EXCEPTION 'Invalid filter_sale_order_item_quantity_min: %', filter_sale_order_item_quantity_min;
	END IF;

	IF filter_sale_order_item_quantity_max IS NOT NULL AND filter_sale_order_item_quantity_max <= 0 
	THEN 
		RAISE EXCEPTION 'Invalid filter_sale_order_item_quantity_max: %', filter_sale_order_item_quantity_max;
	END IF;

	IF filter_sale_order_item_quantity_max IS NOT NULL AND filter_sale_order_item_quantity_min IS NOT NULL 
		AND filter_sale_order_item_quantity_min > filter_sale_order_item_quantity_max
	THEN 
		RAISE EXCEPTION 'Invalid filter_sale_order_item_quantity_min and filter_sale_order_item_quantity_max: Min must be less than max';
	END IF;
	
	-- Check member dob filter 
	IF filter_member_dob_start IS NOT NULL AND filter_member_dob_end IS NOT NULL
	   AND filter_member_dob_start > filter_member_dob_end
	THEN
		RAISE EXCEPTION 'Invalid member DOB range: Start date cannot be later than end date';
	END IF;
	
	-- Check sale order date filter 
	IF filter_sale_order_datetime_start IS NOT NULL
	   AND filter_sale_order_datetime_end IS NOT NULL
	   AND filter_sale_order_datetime_start > filter_sale_order_datetime_end
	THEN
		RAISE EXCEPTION 'Invalid sale order date range: Start date cannot be later than end date';
	END IF;
	
	RETURN QUERY 
	
		SELECT 
			so.id,
			so.order_datetime,
			m.username,
			m.gender,
			p.name,
			p.product_type,
			soi.quantity,
			p.unit_price,
			p.unit_price * soi.quantity AS total_amount,
			so.status,
			overall_summary.total_orders,
			overall_summary.total_revenue,
			overall_summary.num_customers,
			avg_summary.avg_order_value, 
			t2.total_quantity_sold, 
			age_summary.age_group,
			age_summary.total_spending
		FROM member m 
		
		-- ==================================
		-- Joins 
		-- ==================================
		INNER JOIN sale_order so
			ON m.id = so.member_id
			
		INNER JOIN sale_order_item soi
			ON so.id = soi.sale_order_id
			
		INNER JOIN product p 
			ON soi.product_id = p.id
			
		-- Calculate average order value
		LEFT JOIN (
			SELECT
				order_totals.member_id,
				AVG(order_totals.order_value) AS avg_order_value
			FROM (
				SELECT
					so2.member_id,
					so2.id AS sale_order_id,
					SUM(soi2.quantity * p2.unit_price) AS order_value
				FROM member m2
				INNER JOIN sale_order so2
					ON m2.id = so2.member_id
				INNER JOIN sale_order_item soi2
					ON so2.id = soi2.sale_order_id
				INNER JOIN product p2
					ON p2.id = soi2.product_id
				WHERE
					(filter_member_gender IS NULL OR m2.gender = filter_member_gender)
				AND (filter_member_dob_start IS NULL OR m2.dob >= filter_member_dob_start)
				AND (filter_member_dob_end IS NULL OR m2.dob <= filter_member_dob_end)
				AND (filter_sale_order_datetime_start IS NULL
					 OR so2.order_datetime >= filter_sale_order_datetime_start)
				AND (filter_sale_order_datetime_end IS NULL
					 OR so2.order_datetime < filter_sale_order_datetime_end)
				AND (filter_sale_order_status IS NULL OR so2.status = filter_sale_order_status)
				AND (filter_sale_order_item_quantity_min IS NULL
					 OR soi2.quantity >= filter_sale_order_item_quantity_min)
				AND (filter_sale_order_item_quantity_max IS NULL
					 OR soi2.quantity <= filter_sale_order_item_quantity_max)
				AND (filter_product_country IS NULL OR p2.country = filter_product_country)
				AND (filter_product_product_type IS NULL
					 OR p2.product_type = filter_product_product_type)
				GROUP BY so2.member_id, so2.id
			) order_totals
			GROUP BY order_totals.member_id
		) avg_summary
			ON avg_summary.member_id = m.id
			
		-- Top 3 best selling products 
		LEFT JOIN( 
			SELECT
				p.id AS product_id,
				p.name,
				SUM(soi.quantity) AS total_quantity_sold
			FROM member m
			INNER JOIN sale_order so ON m.id = so.member_id
			INNER JOIN sale_order_item soi ON so.id = soi.sale_order_id
			INNER JOIN product p ON soi.product_id = p.id
			-- Filters
			WHERE 
				(filter_member_gender IS NULL OR m.gender = filter_member_gender) 
			AND 
				(filter_member_dob_start IS NULL OR m.dob >= filter_member_dob_start)
			AND 
				(filter_member_dob_end IS NULL OR m.dob <= filter_member_dob_end)
				
			-- Sale order filters
			AND 
				(filter_sale_order_datetime_start IS NULL OR so.order_datetime >= filter_sale_order_datetime_start)
			AND 
				(filter_sale_order_datetime_end IS NULL OR so.order_datetime <= filter_sale_order_datetime_end)
			AND 
				(filter_sale_order_status IS NULL OR so.status = filter_sale_order_status)
				
			-- Sale order item filters
			AND
				(filter_sale_order_item_quantity_min IS NULL OR soi.quantity >= filter_sale_order_item_quantity_min)
			AND 
				(filter_sale_order_item_quantity_max IS NULL OR soi.quantity <= filter_sale_order_item_quantity_max)
				
			-- Product filters
			AND 
				(filter_product_country IS NULL OR p.country = filter_product_country)
			AND
				(filter_product_product_type IS NULL OR p.product_type = filter_product_product_type)
				
			AND so.status IN ('COMPLETED', 'PACKING')
			
			GROUP BY p.id, p.name
			ORDER BY SUM(soi.quantity) DESC
			LIMIT 3
		) t2
		ON t2.product_id = p.id
		
		-- Total spending per age group
		LEFT JOIN (
			SELECT
				CASE
					WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m2.dob)) < 18
						THEN 'Under 18'
					WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m2.dob)) BETWEEN 18 AND 25
						THEN '18-25'
					WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m2.dob)) BETWEEN 26 AND 35
						THEN '26-35'
					WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m2.dob)) BETWEEN 36 AND 50
						THEN '36-50'
					ELSE 'Above 50'
				END AS age_group,

				SUM(soi2.quantity * p2.unit_price) AS total_spending

			FROM member m2
			INNER JOIN sale_order so2 ON m2.id = so2.member_id
			INNER JOIN sale_order_item soi2 ON so2.id = soi2.sale_order_id
			INNER JOIN product p2 ON soi2.product_id = p2.id

			WHERE
				(filter_member_gender IS NULL OR m2.gender = filter_member_gender)
			AND (filter_member_dob_start IS NULL OR m2.dob >= filter_member_dob_start)
			AND (filter_member_dob_end IS NULL OR m2.dob <= filter_member_dob_end)
			AND (filter_sale_order_datetime_start IS NULL
				 OR so2.order_datetime >= filter_sale_order_datetime_start)
			AND (filter_sale_order_datetime_end IS NULL
				 OR so2.order_datetime < filter_sale_order_datetime_end)
			AND (filter_sale_order_status IS NULL OR so2.status = filter_sale_order_status)
			AND (filter_sale_order_item_quantity_min IS NULL
				 OR soi2.quantity >= filter_sale_order_item_quantity_min)
			AND (filter_sale_order_item_quantity_max IS NULL
				 OR soi2.quantity <= filter_sale_order_item_quantity_max)
			AND (filter_product_country IS NULL OR p2.country = filter_product_country)
			AND (filter_product_product_type IS NULL
				 OR p2.product_type = filter_product_product_type)

			GROUP BY
				CASE
					WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m2.dob)) < 18
						THEN 'Under 18'
					WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m2.dob)) BETWEEN 18 AND 25
						THEN '18-25'
					WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m2.dob)) BETWEEN 26 AND 35
						THEN '26-35'
					WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m2.dob)) BETWEEN 36 AND 50
						THEN '36-50'
					ELSE 'Above 50'
				END
		) age_summary
		ON age_summary.age_group =
			CASE
				WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m.dob)) < 18
					THEN 'Under 18'
				WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m.dob)) BETWEEN 18 AND 25
					THEN '18-25'
				WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m.dob)) BETWEEN 26 AND 35
					THEN '26-35'
				WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, m.dob)) BETWEEN 36 AND 50
					THEN '36-50'
				ELSE 'Above 50'
			END
		
		-- OTHERS
		CROSS JOIN (
			SELECT 
				COUNT(DISTINCT so2.id)::BIGINT AS total_orders,
				COALESCE(SUM(p2.unit_price * soi2.quantity), 0)::NUMERIC AS total_revenue,
				COUNT(DISTINCT m2.id)::BIGINT AS num_customers
			FROM member m2
			INNER JOIN sale_order so2
				ON m2.id = so2.member_id
			INNER JOIN sale_order_item soi2
				ON so2.id = soi2.sale_order_id
			INNER JOIN product p2
				ON soi2.product_id = p2.id
			-- Filters
			WHERE
				(filter_member_gender IS NULL OR m2.gender = filter_member_gender)
			AND (filter_member_dob_start IS NULL OR m2.dob >= filter_member_dob_start)
			AND (filter_member_dob_end IS NULL OR m2.dob <= filter_member_dob_end)

			AND (filter_sale_order_datetime_start IS NULL
				 OR so2.order_datetime >= filter_sale_order_datetime_start)

			AND (filter_sale_order_datetime_end IS NULL
				 OR so2.order_datetime < filter_sale_order_datetime_end)

			AND (filter_sale_order_status IS NULL OR so2.status = filter_sale_order_status)

			AND (filter_sale_order_item_quantity_min IS NULL
				 OR soi2.quantity >= filter_sale_order_item_quantity_min)

			AND (filter_sale_order_item_quantity_max IS NULL
				 OR soi2.quantity <= filter_sale_order_item_quantity_max)

			AND (filter_product_country IS NULL OR p2.country = filter_product_country)

			AND (filter_product_product_type IS NULL
				 OR p2.product_type = filter_product_product_type)
		) AS overall_summary

		-- ==================================
		-- Filters
		-- ==================================
		-- Member filters
		WHERE 
			(filter_member_gender IS NULL OR m.gender = filter_member_gender) 
		AND 
			(filter_member_dob_start IS NULL OR m.dob >= filter_member_dob_start)
		AND 
			(filter_member_dob_end IS NULL OR m.dob <= filter_member_dob_end)
			
		-- Sale order filters
		AND 
			(filter_sale_order_datetime_start IS NULL OR so.order_datetime >= filter_sale_order_datetime_start)
		AND 
			(filter_sale_order_datetime_end IS NULL OR so.order_datetime <= filter_sale_order_datetime_end)
		AND 
			(filter_sale_order_status IS NULL OR so.status = filter_sale_order_status)
			
		-- Sale order item filters
		AND
			(filter_sale_order_item_quantity_min IS NULL OR soi.quantity >= filter_sale_order_item_quantity_min)
		AND 
			(filter_sale_order_item_quantity_max IS NULL OR soi.quantity <= filter_sale_order_item_quantity_max)
			
		-- Product filters
		AND 
			(filter_product_country IS NULL OR p.country = filter_product_country)
		AND
			(filter_product_product_type IS NULL OR p.product_type = filter_product_product_type)
		
		-- ==================================
		-- Sorting
		-- ==================================
		ORDER BY

			-- Sort by order date
			CASE
				WHEN sort_by = 'order_date' AND UPPER(sort_order) = 'ASC'
				THEN so.order_datetime 
			END ASC,

			CASE
				WHEN sort_by = 'order_date' AND UPPER(sort_order) = 'DESC'
				THEN so.order_datetime 
			END DESC,


			-- Sort by total amount
			CASE
				WHEN sort_by = 'total_amount' AND UPPER(sort_order) = 'ASC'
				THEN p.unit_price * soi.quantity
			END ASC,

			CASE
				WHEN sort_by = 'total_amount' AND UPPER(sort_order) = 'DESC'
				THEN p.unit_price * soi.quantity
			END DESC,


			-- Sort by customer name 
			CASE
				WHEN sort_by = 'customer_name' AND UPPER(sort_order) = 'ASC'
				THEN m.username
			END ASC,

			CASE
				WHEN sort_by = 'customer_name' AND UPPER(sort_order) = 'DESC'
				THEN m.username
			END DESC,
			
			-- Sort by status
			CASE
				WHEN sort_by = 'status' AND UPPER(sort_order) = 'ASC'
				THEN so.status
			END ASC,

			CASE
				WHEN sort_by = 'status' AND UPPER(sort_order) = 'DESC'
				THEN so.status
			END DESC
		;
		

END;
$$;


--
-- TOC entry 249 (class 1255 OID 178263)
-- Name: update_review(integer, integer, integer, text); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.update_review(IN v_review_id integer, IN v_member_id integer, IN v_rating integer, IN v_text text)
    LANGUAGE plpgsql
    AS $$
BEGIN
	-- Check for null values 
	IF v_review_id IS NULL OR v_member_id IS NULL OR v_rating IS NULL OR v_text IS NULL THEN 
		RAISE EXCEPTION 'Review_id, member_id, rating and text cannot be null';
	END IF;
	
	-- Check for empty string 
	IF TRIM(v_text) = '' THEN 
		RAISE EXCEPTION 'Text cannot be empty';
	END IF;
	
	-- Check rating is between 1 and 5 (inclusive) 
	IF v_rating < 1 OR v_rating > 5 THEN 
		RAISE EXCEPTION 'Rating has to be between 1 and 5 (inclusive)';
	END IF;
	
	-- Check if review exists 
	IF NOT EXISTS (SELECT id FROM review WHERE id = v_review_id) THEN 
		RAISE EXCEPTION 'Review with review id (%) not found', v_review_id;
	END IF;
	
	-- Check if member exists 
	IF NOT EXISTS (SELECT id from member WHERE id = v_member_id) THEN 
		RAISE EXCEPTION 'Member with member id (%) not found', v_member_id;
	END IF;
	
	-- Check if review belongs to member 
	IF NOT EXISTS (SELECT id FROM review WHERE id = v_review_id AND member_id = v_member_id) THEN 
		RAISE EXCEPTION 'Member with member id (%) did not create review with review id (%)', v_member_id, v_review_id;
	END IF;
	
	-- Update review 
	UPDATE review 
	SET 
		rating = v_rating, 
		text = v_text, 
		last_updated = CURRENT_TIMESTAMP
	WHERE id = v_review_id
	AND member_id = v_member_id;
 
END;
$$;


--
-- TOC entry 232 (class 1259 OID 178859)
-- Name: comment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.comment (
    id integer NOT NULL,
    review_id integer NOT NULL,
    parent_comment_id integer,
    member_id integer NOT NULL,
    text text NOT NULL
);


--
-- TOC entry 231 (class 1259 OID 178858)
-- Name: comment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.comment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5088 (class 0 OID 0)
-- Dependencies: 231
-- Name: comment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.comment_id_seq OWNED BY public.comment.id;


--
-- TOC entry 222 (class 1259 OID 178757)
-- Name: member; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.member (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    email character varying(50) NOT NULL,
    dob date NOT NULL,
    password character varying(255) NOT NULL,
    role integer NOT NULL,
    gender character(1) NOT NULL
);


--
-- TOC entry 221 (class 1259 OID 178756)
-- Name: member_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.member_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5089 (class 0 OID 0)
-- Dependencies: 221
-- Name: member_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.member_id_seq OWNED BY public.member.id;


--
-- TOC entry 220 (class 1259 OID 178749)
-- Name: member_role; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.member_role (
    id integer NOT NULL,
    name character varying(25)
);


--
-- TOC entry 219 (class 1259 OID 178748)
-- Name: member_role_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.member_role_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5090 (class 0 OID 0)
-- Dependencies: 219
-- Name: member_role_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.member_role_id_seq OWNED BY public.member_role.id;


--
-- TOC entry 224 (class 1259 OID 178780)
-- Name: product; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product (
    id integer NOT NULL,
    name character varying(255),
    description text,
    unit_price numeric NOT NULL,
    stock_quantity numeric DEFAULT 0 NOT NULL,
    country character varying(100),
    product_type character varying(50),
    image_url character varying(255) DEFAULT '/images/product.png'::character varying,
    manufactured_on timestamp without time zone
);


--
-- TOC entry 223 (class 1259 OID 178779)
-- Name: product_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.product_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5091 (class 0 OID 0)
-- Dependencies: 223
-- Name: product_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.product_id_seq OWNED BY public.product.id;


--
-- TOC entry 230 (class 1259 OID 178831)
-- Name: review; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review (
    id integer NOT NULL,
    member_id integer NOT NULL,
    product_id integer NOT NULL,
    rating integer NOT NULL,
    text text NOT NULL,
    last_updated timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT review_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- TOC entry 229 (class 1259 OID 178830)
-- Name: review_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5092 (class 0 OID 0)
-- Dependencies: 229
-- Name: review_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_id_seq OWNED BY public.review.id;


--
-- TOC entry 226 (class 1259 OID 178794)
-- Name: sale_order; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sale_order (
    id integer NOT NULL,
    member_id integer,
    order_datetime timestamp without time zone NOT NULL,
    status character varying(10)
);


--
-- TOC entry 225 (class 1259 OID 178793)
-- Name: sale_order_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sale_order_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5093 (class 0 OID 0)
-- Dependencies: 225
-- Name: sale_order_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sale_order_id_seq OWNED BY public.sale_order.id;


--
-- TOC entry 228 (class 1259 OID 178808)
-- Name: sale_order_item; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sale_order_item (
    id integer NOT NULL,
    sale_order_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity numeric NOT NULL
);


--
-- TOC entry 227 (class 1259 OID 178807)
-- Name: sale_order_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sale_order_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5094 (class 0 OID 0)
-- Dependencies: 227
-- Name: sale_order_item_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sale_order_item_id_seq OWNED BY public.sale_order_item.id;


--
-- TOC entry 4903 (class 2604 OID 178862)
-- Name: comment id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment ALTER COLUMN id SET DEFAULT nextval('public.comment_id_seq'::regclass);


--
-- TOC entry 4895 (class 2604 OID 178760)
-- Name: member id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member ALTER COLUMN id SET DEFAULT nextval('public.member_id_seq'::regclass);


--
-- TOC entry 4894 (class 2604 OID 178752)
-- Name: member_role id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_role ALTER COLUMN id SET DEFAULT nextval('public.member_role_id_seq'::regclass);


--
-- TOC entry 4896 (class 2604 OID 178783)
-- Name: product id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product ALTER COLUMN id SET DEFAULT nextval('public.product_id_seq'::regclass);


--
-- TOC entry 4901 (class 2604 OID 178834)
-- Name: review id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review ALTER COLUMN id SET DEFAULT nextval('public.review_id_seq'::regclass);


--
-- TOC entry 4899 (class 2604 OID 178797)
-- Name: sale_order id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order ALTER COLUMN id SET DEFAULT nextval('public.sale_order_id_seq'::regclass);


--
-- TOC entry 4900 (class 2604 OID 178811)
-- Name: sale_order_item id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item ALTER COLUMN id SET DEFAULT nextval('public.sale_order_item_id_seq'::regclass);


--
-- TOC entry 4924 (class 2606 OID 178870)
-- Name: comment comment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_pkey PRIMARY KEY (id);


--
-- TOC entry 4908 (class 2606 OID 178773)
-- Name: member member_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_email_key UNIQUE (email);


--
-- TOC entry 4910 (class 2606 OID 178769)
-- Name: member member_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_pkey PRIMARY KEY (id);


--
-- TOC entry 4906 (class 2606 OID 178755)
-- Name: member_role member_role_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_role
    ADD CONSTRAINT member_role_pkey PRIMARY KEY (id);


--
-- TOC entry 4912 (class 2606 OID 178771)
-- Name: member member_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_username_key UNIQUE (username);


--
-- TOC entry 4914 (class 2606 OID 178792)
-- Name: product product_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_pkey PRIMARY KEY (id);


--
-- TOC entry 4920 (class 2606 OID 178847)
-- Name: review review_member_id_product_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT review_member_id_product_id_key UNIQUE (member_id, product_id);


--
-- TOC entry 4922 (class 2606 OID 178845)
-- Name: review review_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT review_pkey PRIMARY KEY (id);


--
-- TOC entry 4918 (class 2606 OID 178819)
-- Name: sale_order_item sale_order_item_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT sale_order_item_pkey PRIMARY KEY (id);


--
-- TOC entry 4916 (class 2606 OID 178801)
-- Name: sale_order sale_order_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order
    ADD CONSTRAINT sale_order_pkey PRIMARY KEY (id);


--
-- TOC entry 4926 (class 2606 OID 178872)
-- Name: comment unique_comment_review; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT unique_comment_review UNIQUE (id, review_id);


--
-- TOC entry 4933 (class 2606 OID 178873)
-- Name: comment fk_member_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_member_id FOREIGN KEY (member_id) REFERENCES public.member(id);


--
-- TOC entry 4931 (class 2606 OID 178848)
-- Name: review fk_member_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT fk_member_id FOREIGN KEY (member_id) REFERENCES public.member(id);


--
-- TOC entry 4927 (class 2606 OID 178774)
-- Name: member fk_member_role_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT fk_member_role_id FOREIGN KEY (role) REFERENCES public.member_role(id);


--
-- TOC entry 4934 (class 2606 OID 178883)
-- Name: comment fk_parent_comment; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_parent_comment FOREIGN KEY (parent_comment_id, review_id) REFERENCES public.comment(id, review_id) ON DELETE CASCADE;


--
-- TOC entry 4932 (class 2606 OID 178853)
-- Name: review fk_product_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT fk_product_id FOREIGN KEY (product_id) REFERENCES public.product(id);


--
-- TOC entry 4935 (class 2606 OID 178878)
-- Name: comment fk_review_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_review_id FOREIGN KEY (review_id) REFERENCES public.review(id) ON DELETE CASCADE;


--
-- TOC entry 4929 (class 2606 OID 178825)
-- Name: sale_order_item fk_sale_order_item_product; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT fk_sale_order_item_product FOREIGN KEY (product_id) REFERENCES public.product(id);


--
-- TOC entry 4930 (class 2606 OID 178820)
-- Name: sale_order_item fk_sale_order_item_sale_order; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT fk_sale_order_item_sale_order FOREIGN KEY (sale_order_id) REFERENCES public.sale_order(id);


--
-- TOC entry 4928 (class 2606 OID 178802)
-- Name: sale_order fk_sale_order_member; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order
    ADD CONSTRAINT fk_sale_order_member FOREIGN KEY (member_id) REFERENCES public.member(id);


-- Completed on 2026-12-24 17:31:32

--
-- PostgreSQL database dump complete
--

\unrestrict aOEzbmoMex3blN08rp9FIfA9371kgbOhv19VWmkxJIEIumMVtwe8b1E7zYdx84x

